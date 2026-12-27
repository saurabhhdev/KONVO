import * as cheerio from "cheerio";
import type { AdapterResult, NormalizedMessage } from "./types";

function formatTimestamp(raw: unknown): string | undefined {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    const ms = raw < 1e12 ? raw * 1000 : raw;
    const d = new Date(ms);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    }
  }
  if (typeof raw === "string" && raw.trim()) {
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
  return undefined;
}

function extractTextFromParts(parts: unknown): string {
  if (!Array.isArray(parts)) return "";
  return parts
    .map((p) => {
      if (typeof p === "string") return p;
      if (p && typeof p === "object" && "text" in p && typeof (p as { text?: unknown }).text === "string") {
        return (p as { text: string }).text;
      }
      return "";
    })
    .filter(Boolean)
    .join("\n")
    .trim();
}

function tryParseNextData(html: string): { title?: string; messages: NormalizedMessage[] } | null {
  const $ = cheerio.load(html);
  const nextDataRaw = $("script#__NEXT_DATA__").text();
  if (!nextDataRaw) return null;

  try {
    const data = JSON.parse(nextDataRaw) as Record<string, unknown>;
    const props = data?.props as Record<string, unknown> | undefined;
    const pageProps = props?.pageProps as Record<string, unknown> | undefined;
    const serverResponse = pageProps?.serverResponse as Record<string, unknown> | undefined;
    const payload = (serverResponse?.data ?? pageProps?.sharedConversation ?? serverResponse) as
      | Record<string, unknown>
      | undefined;

    if (!payload) return null;

    const title = typeof payload.title === "string" ? payload.title.trim() : undefined;
    const messages: NormalizedMessage[] = [];

    // Format A: linear_conversation array
    const linear = payload.linear_conversation;
    if (Array.isArray(linear)) {
      for (const item of linear) {
        const msg = (item as Record<string, unknown>)?.message as Record<string, unknown> | undefined;
        if (!msg) continue;
        const author = (msg.author as Record<string, unknown> | undefined)?.role;
        if (author !== "user" && author !== "assistant") continue;
        const contentObj = msg.content as Record<string, unknown> | undefined;
        const text = extractTextFromParts(contentObj?.parts);
        if (!text) continue;
        messages.push({
          role: author,
          content: text,
          timestamp: formatTimestamp(msg.create_time),
        });
      }
    }

    // Format B: mapping dictionary
    if (messages.length === 0 && payload.mapping && typeof payload.mapping === "object") {
      const mapping = Object.values(payload.mapping as Record<string, Record<string, unknown>>);
      for (const node of mapping) {
        const msg = node?.message as Record<string, unknown> | undefined;
        if (!msg) continue;
        const author = (msg.author as Record<string, unknown> | undefined)?.role;
        if (author !== "user" && author !== "assistant") continue;
        const contentObj = msg.content as Record<string, unknown> | undefined;
        const text = extractTextFromParts(contentObj?.parts);
        if (!text) continue;
        messages.push({
          role: author,
          content: text,
          timestamp: formatTimestamp(msg.create_time),
        });
      }
    }

    if (messages.length > 0) {
      return { title, messages };
    }
  } catch {
    return null;
  }

  return null;
}

function tryParseScriptPayloads(html: string): { title?: string; messages: NormalizedMessage[] } | null {
  const $ = cheerio.load(html);
  const scripts = $("script")
    .map((_, el) => $(el).text() || "")
    .get();

  for (const script of scripts) {
    if (!script.includes("linear_conversation") && !script.includes("\"mapping\"")) {
      continue;
    }

    // Try extracting embedded linear_conversation array
    const linearMatch = /"linear_conversation"\s*:\s*(\[[\s\S]*?\])\s*,\s*"(?:has_more|mapping|title|moderation_results|current_node)/.exec(script);
    if (linearMatch) {
      try {
        const linear = JSON.parse(linearMatch[1]) as Array<Record<string, unknown>>;
        const messages: NormalizedMessage[] = [];
        for (const item of linear) {
          const msg = item?.message as Record<string, unknown> | undefined;
          if (!msg) continue;
          const author = (msg.author as Record<string, unknown> | undefined)?.role;
          if (author !== "user" && author !== "assistant") continue;
          const contentObj = msg.content as Record<string, unknown> | undefined;
          const text = extractTextFromParts(contentObj?.parts);
          if (!text) continue;
          messages.push({
            role: author,
            content: text,
            timestamp: formatTimestamp(msg.create_time),
          });
        }
        if (messages.length > 0) {
          const titleMatch = /"title"\s*:\s*"([^"]{1,160})"/.exec(script);
          return { title: titleMatch?.[1], messages };
        }
      } catch {
        // Continue to next script
      }
    }
  }

  return null;
}

function resolveTurboValue(
  arr: unknown[],
  val: unknown,
  depth = 0,
  seen = new Set<number>()
): unknown {
  if (depth > 24) return undefined;

  if (typeof val === "number" && Number.isInteger(val)) {
    if (val < 0 || val >= arr.length || seen.has(val)) return undefined;
    seen.add(val);
    const resolved = resolveTurboValue(arr, arr[val], depth + 1, seen);
    seen.delete(val);
    return resolved;
  }

  if (Array.isArray(val)) {
    return val.map((item) => resolveTurboValue(arr, item, depth + 1, seen));
  }

  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      let keyName = k;
      if (k.startsWith("_")) {
        const keyIdx = Number(k.slice(1));
        if (Number.isInteger(keyIdx) && keyIdx >= 0 && keyIdx < arr.length) {
          const resolvedKey = arr[keyIdx];
          if (typeof resolvedKey === "string") {
            keyName = resolvedKey;
          }
        }
      }
      out[keyName] = resolveTurboValue(arr, v, depth + 1, seen);
    }
    return out;
  }

  return val;
}

function collectMessagesFromResolvedTree(
  node: unknown,
  messages: NormalizedMessage[],
  titleRef: { value?: string },
  depth = 0
) {
  if (depth > 20 || !node || typeof node !== "object") return;

  if (Array.isArray(node)) {
    for (const item of node) {
      collectMessagesFromResolvedTree(item, messages, titleRef, depth + 1);
    }
    return;
  }

  const obj = node as Record<string, unknown>;
  if (!titleRef.value && typeof obj.title === "string" && obj.title.trim()) {
    titleRef.value = obj.title.trim();
  }

  // Match ChatGPT message shape A: { author: { role }, content: { parts } | string }
  const author = obj.author as Record<string, unknown> | undefined;
  const rawRole =
    author?.role === "user" || author?.role === "assistant"
      ? author.role
      : obj.role === "user" || obj.role === "assistant"
        ? obj.role
        : null;

  if (rawRole) {
    const content = obj.content as Record<string, unknown> | string | undefined;
    const text =
      typeof content === "string"
        ? content.trim()
        : content && typeof content === "object" && Array.isArray(content.parts)
          ? extractTextFromParts(content.parts)
          : Array.isArray(obj.parts)
            ? extractTextFromParts(obj.parts)
            : typeof obj.text === "string"
              ? obj.text.trim()
              : "";

    if (text) {
      messages.push({
        role: rawRole,
        content: text,
        timestamp: formatTimestamp(obj.create_time),
      });
      return;
    }
  }

  for (const val of Object.values(obj)) {
    if (val && typeof val === "object") {
      collectMessagesFromResolvedTree(val, messages, titleRef, depth + 1);
    }
  }
}

function tryParseStreamEnqueue(html: string): { title?: string; messages: NormalizedMessage[] } | null {
  const $ = cheerio.load(html);
  const scripts = $("script")
    .map((_, el) => $(el).text() || "")
    .get();

  const messages: NormalizedMessage[] = [];
  const titleRef: { value?: string } = {};

  for (const script of scripts) {
    if (!script.includes("enqueue(")) continue;

    const enqueueRegex = /enqueue\("((?:[^"\\]|\\.)*)"\)/g;
    let match: RegExpExecArray | null;
    while ((match = enqueueRegex.exec(script)) !== null) {
      let decoded: string;
      try {
        decoded = JSON.parse(`"${match[1]}"`) as string;
      } catch {
        continue;
      }

      // React Router / Turbo-Stream chunks can be newline-delimited JSON (with optional flight prefix like "1:[...]")
      const lines = decoded
        .split(/\r?\n/)
        .map((l) => l.trim().replace(/^[a-zA-Z0-9]+:/, ""))
        .filter((l) => l.startsWith("[") || l.startsWith("{"));
      for (const line of lines) {
        try {
          const parsed = JSON.parse(line) as unknown;
          if (Array.isArray(parsed)) {
            const root = resolveTurboValue(parsed, 0);
            collectMessagesFromResolvedTree(root, messages, titleRef);

            if (messages.length === 0) {
              for (let i = 0; i < parsed.length; i++) {
                if (parsed[i] !== "user" && parsed[i] !== "assistant") continue;
                const role = parsed[i] as "user" | "assistant";
                for (let j = i + 1; j < Math.min(parsed.length, i + 16); j++) {
                  if (parsed[j] === "parts" && Array.isArray(parsed[j + 1])) {
                    const partIndices = parsed[j + 1] as unknown[];
                    const text = partIndices
                      .map((idx) =>
                        typeof idx === "number" && typeof parsed[idx] === "string"
                          ? parsed[idx]
                          : typeof idx === "string"
                            ? idx
                            : ""
                      )
                      .filter(Boolean)
                      .join("\n")
                      .trim();
                    if (text) {
                      messages.push({ role, content: text });
                    }
                    break;
                  }
                }
              }
            }
          } else if (parsed && typeof parsed === "object") {
            collectMessagesFromResolvedTree(parsed, messages, titleRef);
          }
        } catch {
          // Ignore non-JSON stream chunks
        }
      }
    }
  }

  return messages.length > 0 ? { title: titleRef.value, messages } : null;
}

function tryParseOctaneConversation(html: string): { title?: string; messages: NormalizedMessage[] } | null {
  const $ = cheerio.load(html);
  const scripts = $("script")
    .map((_, el) => $(el).text() || "")
    .get();

  for (const script of scripts) {
    if (!script.includes('"label":"Conversation"') || !script.includes('"rows"')) {
      continue;
    }

    try {
      const data = JSON.parse(script) as {
        rows?: Array<{
          frame?: { id?: string; role?: string; text?: string };
          source?: { markdown?: string };
        }>;
      };
      if (!Array.isArray(data.rows)) continue;

      const messages: NormalizedMessage[] = [];
      for (const row of data.rows) {
        const role = row.frame?.role;
        if (role !== "user" && role !== "assistant") continue;

        const id = row.frame?.id;
        const fromFrame = typeof row.frame?.text === "string" ? row.frame.text.trim() : "";
        const fromMarkdown =
          typeof row.source?.markdown === "string" ? row.source.markdown.trim() : "";
        const rawDom = id ? $(`[id="${id}"]`).html() || $(`[id="${id}"]`).text() : "";
        let fromDom = "";
        if (rawDom) {
          const pass1 = cheerio
            .load(rawDom.replace(/<!--[\s\S]*?-->/g, ""))
            .text();
          // Second pass strips any entity-escaped HTML tags (e.g. &lt;p&gt; inside Octane templates)
          fromDom = (pass1.includes("<") ? cheerio.load(pass1).text() : pass1)
            .replace(/\n{3,}/g, "\n\n")
            .trim();
        }

        const content = fromFrame || fromMarkdown || fromDom;
        if (content) {
          messages.push({ role, content });
        }
      }

      if (messages.length > 0) {
        const title = $("title").text().replace(/\s*\|\s*ChatGPT.*$/i, "").trim() || undefined;
        return { title, messages };
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function parseChatGptHtml(html: string): AdapterResult {
  const lower = html.toLowerCase();
  if (
    lower.includes("just a moment...") ||
    lower.includes("cf-browser-verification") ||
    lower.includes("enable javascript and cookies to continue")
  ) {
    return {
      ok: false,
      code: "BLOCKED",
      error:
        "ChatGPT blocked automated fetching with a browser check. Copy the conversation and use Manual Paste below.",
    };
  }

  if (
    lower.includes("shared link not found") ||
    lower.includes("unable to load conversation") ||
    lower.includes("conversation not found")
  ) {
    return {
      ok: false,
      code: "EXPIRED_OR_PRIVATE",
      error: "This ChatGPT share link is expired, deleted, or private.",
    };
  }

  const fromNextData = tryParseNextData(html);
  if (fromNextData && fromNextData.messages.length > 0) {
    return {
      ok: true,
      platform: "chatgpt",
      title: fromNextData.title,
      messages: fromNextData.messages,
    };
  }

  const fromScripts = tryParseScriptPayloads(html);
  if (fromScripts && fromScripts.messages.length > 0) {
    return {
      ok: true,
      platform: "chatgpt",
      title: fromScripts.title,
      messages: fromScripts.messages,
    };
  }

  const fromStream = tryParseStreamEnqueue(html);
  if (fromStream && fromStream.messages.length > 0) {
    return {
      ok: true,
      platform: "chatgpt",
      title: fromStream.title,
      messages: fromStream.messages,
    };
  }

  const fromOctane = tryParseOctaneConversation(html);
  if (fromOctane && fromOctane.messages.length > 0) {
    return {
      ok: true,
      platform: "chatgpt",
      title: fromOctane.title,
      messages: fromOctane.messages,
    };
  }

  // Fallback: semantic DOM extraction
  const $ = cheerio.load(html);
  const rawTitle = $("h1").first().text().trim() || $("title").text().replace(/\s*\|\s*ChatGPT.*$/i, "").trim();
  const messages: NormalizedMessage[] = [];

  $("[data-message-author-role]").each((_, el) => {
    const roleAttr = $(el).attr("data-message-author-role");
    if (roleAttr !== "user" && roleAttr !== "assistant") return;
    const text = $(el).text().replace(/\s+\n/g, "\n").trim();
    if (!text) return;
    const timeEl = $(el).find("time").first();
    const ts = formatTimestamp(timeEl.attr("datetime") || timeEl.text());
    messages.push({
      role: roleAttr,
      content: text,
      ...(ts ? { timestamp: ts } : {}),
    });
  });

  if (messages.length === 0) {
    return {
      ok: false,
      code: "PARSE_FAILED",
      error:
        "ChatGPT renders this share link client-side (or behind bot protection) without embedding the messages in static HTML. Copy the conversation from your browser and use Manual Paste below.",
    };
  }

  return {
    ok: true,
    platform: "chatgpt",
    ...(rawTitle ? { title: rawTitle } : {}),
    messages,
  };
}
