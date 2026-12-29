import { describe, expect, it } from "bun:test";
import { validatePublicShareUrl } from "@/lib/validation/url";

describe("validatePublicShareUrl", () => {
  it("accepts valid ChatGPT share URLs including /share/e/ and bare host pastes", () => {
    const res = validatePublicShareUrl("https://chatgpt.com/share/6aaf6956-af60-83ee-1234/");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("chatgpt");
      expect(res.url).toBe("https://chatgpt.com/share/6aaf6956-af60-83ee-1234");
    }

    const embedStyle = validatePublicShareUrl("chatgpt.com/share/e/6aaf6956-af60-83ee-1234");
    expect(embedStyle.ok).toBe(true);
    if (embedStyle.ok) {
      expect(embedStyle.platform).toBe("chatgpt");
      expect(embedStyle.url).toBe("https://chatgpt.com/share/e/6aaf6956-af60-83ee-1234");
    }
  });

  it("accepts valid Claude share URLs", () => {
    const res = validatePublicShareUrl("https://claude.ai/share/abc-123-def");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.platform).toBe("claude");
    }
  });

  it("accepts valid Gemini share URLs (gemini.google.com and g.co)", () => {
    const googleUrl = validatePublicShareUrl("https://gemini.google.com/share/a1b2c3d4e5f6");
    expect(googleUrl.ok).toBe(true);
    if (googleUrl.ok) {
      expect(googleUrl.platform).toBe("gemini");
      expect(googleUrl.url).toBe("https://gemini.google.com/share/a1b2c3d4e5f6");
    }

    const shortUrl = validatePublicShareUrl("g.co/gemini/share/xyz987");
    expect(shortUrl.ok).toBe(true);
    if (shortUrl.ok) {
      expect(shortUrl.platform).toBe("gemini");
      expect(shortUrl.url).toBe("https://g.co/gemini/share/xyz987");
    }
  });

  it("accepts valid Grok share URLs (grok.com and x.com)", () => {
    const grokUrl = validatePublicShareUrl("https://grok.com/share/bG9nLXNoYXJl");
    expect(grokUrl.ok).toBe(true);
    if (grokUrl.ok) {
      expect(grokUrl.platform).toBe("grok");
      expect(grokUrl.url).toBe("https://grok.com/share/bG9nLXNoYXJl");
    }

    const xGrokUrl = validatePublicShareUrl("https://x.com/i/grok/share/abc123def");
    expect(xGrokUrl.ok).toBe(true);
    if (xGrokUrl.ok) {
      expect(xGrokUrl.platform).toBe("grok");
      expect(xGrokUrl.url).toBe("https://x.com/i/grok/share/abc123def");
    }
  });

  it("rejects non-HTTPS URLs", () => {
    const res = validatePublicShareUrl("http://chatgpt.com/share/abc-123");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("INVALID_URL");
  });

  it("rejects private and loopback addresses", () => {
    expect(validatePublicShareUrl("https://127.0.0.1/share/abc").ok).toBe(false);
    expect(validatePublicShareUrl("https://localhost/share/abc").ok).toBe(false);
    expect(validatePublicShareUrl("https://192.168.1.10/share/abc").ok).toBe(false);
  });

  it("rejects unsupported platforms and non-share paths", () => {
    const otherSite = validatePublicShareUrl("https://example.com/share/abc");
    expect(otherSite.ok).toBe(false);
    if (!otherSite.ok) expect(otherSite.code).toBe("UNSUPPORTED_URL");

    const chatgptRoot = validatePublicShareUrl("https://chatgpt.com/c/12345");
    expect(chatgptRoot.ok).toBe(false);
    if (!chatgptRoot.ok) expect(chatgptRoot.code).toBe("UNSUPPORTED_URL");
  });
});
