import * as cheerio from "cheerio";
import type { AdapterResult, NormalizedMessage } from "./types";

export function parseGrokHtml(html: string): AdapterResult {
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
        "Grok blocked automated fetching with a browser check. Copy the conversation and use Paste & Import Clipboard below.",
    };
  }

  if (
    lower.includes("share not found") ||
    lower.includes("conversation not found") ||
    lower.includes("sign in to x") ||
    lower.includes("log in to grok")
  ) {
    return {
      ok: false,
      code: "EXPIRED_OR_PRIVATE",
      error: "This Grok share link is expired, private, or requires sign-in.",
    };
  }

  const $ = cheerio.load(html);
  const title =
    $("h1").first().text().trim() ||
    $("title").text().replace(/\s*[-|]\s*Grok.*$/i, "").trim() ||
    undefined;

  const messages: NormalizedMessage[] = [];

  // Strategy 1: Semantic DOM turns
  $(
    "[data-message-author-role], [data-testid='user-message'], [data-testid='assistant-message'], .message-bubble"
  ).each((_, el) => {
    const roleAttr = $(el).attr("data-message-author-role") || "";
    const testId = $(el).attr("data-testid") || "";
    const cls = $(el).attr("class") || "";

    const isUser =
      roleAttr === "user" ||
      testId.includes("user") ||
      cls.includes("user");

    const clone = $(el).clone();
    clone.find("button, script, style").remove();
    const text = clone.text().replace(/\s+\n/g, "\n").trim();
    if (!text) return;

    const last = messages[messages.length - 1];
    if (last && last.content === text) return;

    messages.push({
      role: isUser ? "user" : "assistant",
      content: text,
    });
  });

  if (messages.length === 0) {
    return {
      ok: false,
      code: "PARSE_FAILED",
      error:
        "Grok renders this share link client-side without embedding the messages in static HTML. Copy the conversation and use Paste & Import Clipboard below.",
    };
  }

  return {
    ok: true,
    platform: "grok",
    ...(title ? { title } : {}),
    messages,
  };
}
