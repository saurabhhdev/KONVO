import type { AdapterResult, NormalizedMessage } from "./types";

const SPEAKER_LINE_REGEX =
  /^(You said|ChatGPT said|Claude said|Gemini said|You|User|Human|Me|ChatGPT|Claude|Assistant|AI|Gemini)\s*:?\s*(.*)$/i;

const USER_LABELS = new Set(["you", "you said", "user", "human", "me"]);
const ASSISTANT_LABELS = new Set([
  "chatgpt",
  "chatgpt said",
  "claude",
  "claude said",
  "assistant",
  "ai",
  "gemini",
  "gemini said",
]);

export function parseManualConversation(rawText: string): AdapterResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: "EMPTY_CONVERSATION",
      error: "Please paste at least one message before importing.",
    };
  }

  const lines = trimmed.split(/\r?\n/);
  const messages: NormalizedMessage[] = [];
  let currentRole: "user" | "assistant" | null = null;
  let buffer: string[] = [];

  const flush = () => {
    const content = buffer.join("\n").trim();
    if (content && currentRole) {
      messages.push({ role: currentRole, content });
    }
    buffer = [];
  };

  for (const line of lines) {
    const trimmedLine = line.trim();
    const match = SPEAKER_LINE_REGEX.exec(trimmedLine);
    const label = match?.[1].toLowerCase();
    const isExactSpeakerHeader =
      match &&
      (trimmedLine.includes(":") ||
        label === "you said" ||
        label === "chatgpt said" ||
        label === "claude said" ||
        label === "gemini said");

    if (match && label && isExactSpeakerHeader && (USER_LABELS.has(label) || ASSISTANT_LABELS.has(label))) {
      flush();
      currentRole = USER_LABELS.has(label) ? "user" : "assistant";
      if (match[2]) {
        buffer.push(match[2]);
      }
    } else {
      if (!currentRole) {
        currentRole = "user";
      }
      buffer.push(line);
    }
  }
  flush();

  if (messages.length === 0) {
    return {
      ok: false,
      code: "EMPTY_CONVERSATION",
      error: "Could not find any non-empty messages in the pasted text.",
    };
  }

  return {
    ok: true,
    platform: "manual",
    title: "Pasted Conversation",
    messages,
  };
}
