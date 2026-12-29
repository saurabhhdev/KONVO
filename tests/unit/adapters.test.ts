import { describe, expect, it } from "bun:test";
import { parseChatGptHtml } from "@/lib/adapters/chatgpt";
import { parseClaudeHtml } from "@/lib/adapters/claude";
import { parseGeminiHtml } from "@/lib/adapters/gemini";
import { parseGrokHtml } from "@/lib/adapters/grok";
import { parseManualConversation } from "@/lib/adapters/manual";

describe("parseChatGptHtml", () => {
  it("extracts messages from __NEXT_DATA__ linear_conversation", () => {
    const html = `
      <html>
        <head><title>API Design | ChatGPT</title></head>
        <body>
          <script id="__NEXT_DATA__" type="application/json">
            {
              "props": {
                "pageProps": {
                  "serverResponse": {
                    "data": {
                      "title": "API Design",
                      "linear_conversation": [
                        {
                          "message": {
                            "author": { "role": "user" },
                            "content": { "parts": ["Should we use REST or GraphQL?"] },
                            "create_time": 1726780000
                          }
                        },
                        {
                          "message": {
                            "author": { "role": "assistant" },
                            "content": { "parts": ["For v1, REST with Zod validation is simpler."] },
                            "create_time": 1726780060
                          }
                        }
                      ]
                    }
                  }
                }
              }
            }
          </script>
        </body>
      </html>
    `;
    const res = parseChatGptHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("chatgpt");
      expect(res.title).toBe("API Design");
      expect(res.messages).toHaveLength(2);
      expect(res.messages[0].role).toBe("user");
      expect(res.messages[1].role).toBe("assistant");
    }
  });

  it("extracts messages from React Router Turbo-Stream indexed-key payload", () => {
    // React Router v7 Turbo-Stream table where keys are "_<index>" pointing into the array
    const turboPayload = JSON.stringify([
      { _1: 2, _3: 4 }, // 0: root
      "title", // 1
      "Turbo Share", // 2
      "linear_conversation", // 3
      [5], // 4
      { _6: 7, _8: 11 }, // 5: message node
      "author", // 6
      { _9: 10 }, // 7
      "content", // 8
      "role", // 9
      "user", // 10
      { _12: [13] }, // 11
      "parts", // 12
      "Hello from Turbo-Stream!", // 13
    ]);
    const escaped = JSON.stringify(turboPayload).slice(1, -1);
    const html = `<html><body><script>window.__reactRouterContext.streamController.enqueue("${escaped}");</script></body></html>`;
    const res = parseChatGptHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.title).toBe("Turbo Share");
      expect(res.messages).toHaveLength(1);
      expect(res.messages[0]).toEqual({
        role: "user",
        content: "Hello from Turbo-Stream!",
      });
    }
  });

  it("extracts messages from React Router streamController.enqueue payload", () => {
    const turboPayload = JSON.stringify([
      "author",
      "role",
      "user",
      "content",
      "parts",
      [6],
      "How do I export AI context?",
      "author",
      "role",
      "assistant",
      "content",
      "parts",
      [13],
      "Use KONVO to export Markdown or JSON.",
    ]);
    const escaped = JSON.stringify(turboPayload).slice(1, -1);
    const html = `<html><body><script>window.__reactRouterContext.streamController.enqueue("${escaped}");</script></body></html>`;
    const res = parseChatGptHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.messages).toHaveLength(2);
      expect(res.messages[0]).toEqual({
        role: "user",
        content: "How do I export AI context?",
      });
      expect(res.messages[1]).toEqual({
        role: "assistant",
        content: "Use KONVO to export Markdown or JSON.",
      });
    }
  });

  it("extracts messages from Octane Conversation script + DOM id", () => {
    const octane = JSON.stringify({
      label: "Conversation",
      rows: [
        { frame: { id: "u1", role: "user", text: "Build a visual diff tool." } },
        { frame: { id: "a1", role: "assistant" }, source: { markdown: "" } },
      ],
    });
    const html = `<html><head><title>Visual Diff</title></head><body><main><div id="a1">Here is an architecture plan.</div></main><script>${octane}</script></body></html>`;
    const res = parseChatGptHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.title).toBe("Visual Diff");
      expect(res.messages).toEqual([
        { role: "user", content: "Build a visual diff tool." },
        { role: "assistant", content: "Here is an architecture plan." },
      ]);
    }
  });

  it("detects blocked Cloudflare pages", () => {
    const res = parseChatGptHtml("<html><title>Just a moment...</title></html>");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("BLOCKED");
  });
});

describe("parseClaudeHtml", () => {
  it("extracts messages from Next.js __next_f RSC payload with nested content arrays", () => {
    const rscPayload = JSON.stringify({
      name: "Claude RSC Share",
      chat_messages: [
        {
          sender: "human",
          content: [{ type: "text", text: "Summarize our architecture." }],
          created_at: "2026-12-25T10:00:00Z",
        },
        {
          sender: "assistant",
          content: [{ type: "text", text: "Next.js App Router with Zod." }],
          created_at: "2026-12-25T10:00:05Z",
        },
      ],
    });
    const escaped = JSON.stringify(rscPayload).slice(1, -1);
    const html = `<html><body><script>self.__next_f.push([1,"${escaped}"])</script></body></html>`;
    const res = parseClaudeHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("claude");
      expect(res.title).toBe("Claude RSC Share");
      expect(res.messages).toHaveLength(2);
      expect(res.messages[0].content).toBe("Summarize our architecture.");
      expect(res.messages[1].content).toBe("Next.js App Router with Zod.");
    }
  });

  it("extracts messages from DOM fallback", () => {
    const html = `
      <html>
        <head><title>Migration Plan - Claude</title></head>
        <body>
          <div data-testid="user-message">Let's keep API keys server-side.</div>
          <div data-testid="assistant-message">Agreed. We will use Next.js route handlers.</div>
        </body>
      </html>
    `;
    const res = parseClaudeHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("claude");
      expect(res.title).toBe("Migration Plan");
      expect(res.messages).toHaveLength(2);
    }
  });
});

describe("parseManualConversation", () => {
  it("parses labeled speaker turns", () => {
    const raw = `You: Build a context exporter.\nAssistant: We will export Markdown and JSON.`;
    const res = parseManualConversation(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("manual");
      expect(res.messages).toEqual([
        { role: "user", content: "Build a context exporter." },
        { role: "assistant", content: "We will export Markdown and JSON." },
      ]);
    }
  });

  it("parses raw ChatGPT copy-paste with You said / ChatGPT said", () => {
    const raw = `You said:\nLet's use Next.js.\nChatGPT said:\nSounds good, keeping it stateless.`;
    const res = parseManualConversation(raw);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.messages).toEqual([
        { role: "user", content: "Let's use Next.js." },
        { role: "assistant", content: "Sounds good, keeping it stateless." },
      ]);
    }
  });

  it("rejects empty input", () => {
    const res = parseManualConversation("   \n  ");
    expect(res.ok).toBe(false);
  });
});

describe("parseGeminiHtml", () => {
  it("extracts messages from Gemini DOM user-query and model-response elements", () => {
    const html = `
      <html>
        <head><title>Gemini - Architecture Review</title></head>
        <body>
          <main>
            <user-query>
              <div class="query-text">How should we structure our API routes?</div>
            </user-query>
            <model-response>
              <div class="markdown">Validate inputs with Zod at the boundary and keep handlers thin.</div>
            </model-response>
          </main>
        </body>
      </html>
    `;
    const res = parseGeminiHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("gemini");
      expect(res.title).toBe("Architecture Review");
      expect(res.messages).toEqual([
        { role: "user", content: "How should we structure our API routes?" },
        {
          role: "assistant",
          content: "Validate inputs with Zod at the boundary and keep handlers thin.",
        },
      ]);
    }
  });
});

describe("parseGrokHtml", () => {
  it("extracts messages from Grok DOM message-author-role elements", () => {
    const html = `
      <html>
        <head><title>SQL Indexing Tips - Grok</title></head>
        <body>
          <main>
            <div data-message-author-role="user">When should I add a composite index?</div>
            <div data-message-author-role="assistant">Add one when queries filter on multiple columns in a fixed left-to-right order.</div>
          </main>
        </body>
      </html>
    `;
    const res = parseGrokHtml(html);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("grok");
      expect(res.title).toBe("SQL Indexing Tips");
      expect(res.messages).toEqual([
        { role: "user", content: "When should I add a composite index?" },
        {
          role: "assistant",
          content:
            "Add one when queries filter on multiple columns in a fixed left-to-right order.",
        },
      ]);
    }
  });
});
