import * as cheerio from "cheerio";
import type { AdapterResult, NormalizedMessage } from "./types";

function normalizeTimestamp(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  const d = new Date(raw);
  if (!Number.isNaN(d.getTime())) {
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }
  return raw.trim();
}

function extractBalancedJsonArray(source: string, openBracketIndex: number): string | null {
  if (source[openBracketIndex] !== "[") return null;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = openBracketIndex; i < source.length; i++) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        return source.slice(openBracketIndex, i + 1);
      }
    }
  }
  return null;
}

function parseChatMessagesArray(
  parsed: Array<Record<string, unknown>>
): NormalizedMessage[] {
  const messages: NormalizedMessage[] = [];
  for (const item of parsed) {
    const sender = item.sender;
    const role =
      sender === "human" || sender === "user"
        ? "user"
        : sender === "assistant"
          ? "assistant"
          : null;
    if (!role) continue;

    const text =
      typeof item.text === "string" && item.text.trim()
        ? item.text.trim()
        : Array.isArray(item.content)
          ? item.content
              .map((c) =>
                c && typeof c === "object" && "text" in c
                  ? String((c as { text: unknown }).text)
                  : ""
              )
              .filter(Boolean)
              .join("\n")
              .trim()
          : "";

    if (!text) continue;
    const ts = normalizeTimestamp(item.created_at);
    messages.push({ role, content: text, ...(ts ? { timestamp: ts } : {}) });
  }
  return messages;
}

function extractFromTextBlob(blob: string): { title?: string; messages: NormalizedMessage[] } | null {
  const keyMatch = /"chat_messages"\s*:\s*\[/.exec(blob);
  if (!keyMatch) return null;

  const openIdx = keyMatch.index + keyMatch[0].length - 1;
  const arrayJson = extractBalancedJsonArray(blob, openIdx);
  if (!arrayJson) return null;

  try {
    const parsed = JSON.parse(arrayJson) as Array<Record<string, unknown>>;
    const messages = parseChatMessagesArray(parsed);
    if (messages.length > 0) {
      const titleMatch = /"name"\s*:\s*"([^"]{1,160})"/.exec(blob);
      return { title: titleMatch?.[1], messages };
    }
  } catch {
    return null;
  }
  return null;
}

function tryParseClaudeEmbeddedJson(html: string): { title?: string; messages: NormalizedMessage[] } | null {
  const $ = cheerio.load(html);
  const scripts = $("script")
    .map((_, el) => $(el).html() || "")
    .get();

  // 1) Direct JSON in <script> tags
  for (const script of scripts) {
    if (script.includes('"chat_messages"')) {
      const direct = extractFromTextBlob(script);
      if (direct) return direct;
    }
  }

  // 2) Next.js App Router RSC Flight chunks: self.__next_f.push([1, "..."])
  const rscChunks: string[] = [];
  const pushRegex = /self\.__next_f\.push\(\[\s*\d+\s*,\s*"((?:[^"\\]|\\.)*)"\s*\]\)/g;
  for (const script of scripts) {
    if (!script.includes("__next_f.push")) continue;
    let m: RegExpExecArray | null;
    while ((m = pushRegex.exec(script)) !== null) {
      try {
        rscChunks.push(JSON.parse(`"${m[1]}"`) as string);
      } catch {
        continue;
      }
    }
  }

  if (rscChunks.length > 0) {
    const combined = rscChunks.join("");
    const fromRsc = extractFromTextBlob(combined);
    if (fromRsc) return fromRsc;
  }

  return null;
}

export function parseClaudeHtml(html: string): AdapterResult {
  const lower = html.toLowerCase();
  if (
    lower.includes("just a moment...") ||
    lower.includes("cf-browser-verification") ||
    lower.includes("attention required! | cloudflare")
  ) {
    return {
      ok: false,
      code: "BLOCKED",
      error:
        "Claude blocked automated fetching with a browser check. Copy the conversation and use Paste & Import Clipboard below.",
    };
  }

  if (
    lower.includes("chat not found") ||
    lower.includes("this conversation is no longer shared") ||
    lower.includes("sign in to claude")
  ) {
    return {
      ok: false,
      code: "EXPIRED_OR_PRIVATE",
      error: "This Claude share link is expired, private, or requires sign-in.",
    };
  }

  const fromJson = tryParseClaudeEmbeddedJson(html);
  if (fromJson && fromJson.messages.length > 0) {
    return {
      ok: true,
      platform: "claude",
      ...(fromJson.title ? { title: fromJson.title } : {}),
      messages: fromJson.messages,
    };
  }

  const $ = cheerio.load(html);
  const title = $("h1").first().text().trim() || $("title").text().replace(/\s*-\s*Claude.*$/i, "").trim();
  const messages: NormalizedMessage[] = [];

  $("[data-testid='user-message'], [data-testid='assistant-message'], .font-user-message, .font-claude-message").each(
    (_, el) => {
      const testId = $(el).attr("data-testid") || "";
      const className = $(el).attr("class") || "";
      const isUser =
        testId.includes("user") || className.includes("font-user-message");
      const text = $(el).text().replace(/\s+\n/g, "\n").trim();
      if (!text) return;
      messages.push({
        role: isUser ? "user" : "assistant",
        content: text,
      });
    }
  );

  if (messages.length === 0) {
    return {
      ok: false,
      code: "PARSE_FAILED",
      error:
        "Claude renders this share link client-side (or behind bot protection) without embedding the messages in static HTML. Copy the conversation and click Paste & Import Clipboard below.",
    };
  }

  return {
    ok: true,
    platform: "claude",
    ...(title ? { title } : {}),
    messages,
  };
}
