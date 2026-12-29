import * as cheerio from "cheerio";
import type { AdapterResult, NormalizedMessage } from "./types";

export function parseGeminiHtml(html: string): AdapterResult {
  const lower = html.toLowerCase();

  if (
    lower.includes("just a moment...") ||
    lower.includes("cf-browser-verification") ||
    lower.includes("unusual traffic from your computer")
  ) {
    return {
      ok: false,
      code: "BLOCKED",
      error:
        "Gemini blocked automated fetching with a browser check. Copy the conversation and use Paste & Import Clipboard below.",
    };
  }

  if (
    lower.includes("this share link has expired") ||
    lower.includes("conversation not found") ||
    lower.includes("can't find that page") ||
    lower.includes("sign in - google accounts")
  ) {
    return {
      ok: false,
      code: "EXPIRED_OR_PRIVATE",
      error: "This Gemini share link is expired, deleted, or private.",
    };
  }

  const $ = cheerio.load(html);
  const title =
    $("h1").first().text().trim() ||
    $("title")
      .text()
      .replace(/^(?:Google\s+)?Gemini\s*[-|]\s*/i, "")
      .replace(/\s*[-|]\s*(?:Google\s+)?Gemini$/i, "")
      .trim() ||
    undefined;

  const messages: NormalizedMessage[] = [];

  // Primary DOM selectors used by Gemini web share pages
  $(
    "user-query, model-response, .query-text, .response-container-content, [data-test-id='user-query'], [data-test-id='model-response']"
  ).each((_, el) => {
    const tag = (el.tagName || "").toLowerCase();
    const testId = $(el).attr("data-test-id") || "";
    const cls = $(el).attr("class") || "";

    const isUser =
      tag === "user-query" ||
      testId === "user-query" ||
      cls.includes("query-text");

    const clone = $(el).clone();
    clone.find("button, script, style, .action-buttons").remove();
    const text = clone.text().replace(/\s+\n/g, "\n").trim();
    if (!text) return;

    // Avoid duplicate pushes if nested selectors both match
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
        "Gemini renders this share link client-side without embedding the messages in static HTML. Copy the conversation and use Paste & Import Clipboard below.",
    };
  }

  return {
    ok: true,
    platform: "gemini",
    ...(title ? { title } : {}),
    messages,
  };
}
