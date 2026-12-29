import { APP_CONFIG } from "@/lib/config";

export type SupportedPlatform = "chatgpt" | "claude" | "gemini" | "grok";

export type UrlValidationResult =
  | {
      ok: true;
      url: string;
      platform: SupportedPlatform;
    }
  | {
      ok: false;
      code: "INVALID_URL" | "UNSUPPORTED_URL" | "PRIVATE_NETWORK";
      error: string;
    };

const CHATGPT_HOSTS = new Set([
  "chatgpt.com",
  "www.chatgpt.com",
  "chat.openai.com",
]);
const CLAUDE_HOSTS = new Set(["claude.ai", "www.claude.ai"]);
const GEMINI_HOSTS = new Set(["gemini.google.com", "g.co"]);
const GROK_HOSTS = new Set(["grok.com", "www.grok.com", "x.com", "www.x.com"]);

const SHARE_PATH_REGEX = /^\/share\/(?:e\/)?[a-zA-Z0-9_-]+(?:\/)?$/;
const GEMINI_GCO_PATH_REGEX = /^\/gemini\/share\/[a-zA-Z0-9_-]+(?:\/)?$/;
const X_GROK_PATH_REGEX = /^\/i\/grok\/share\/[a-zA-Z0-9_-]+(?:\/)?$/;

export function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "::"
  ) {
    return true;
  }

  // IPv6 private/link-local ranges (fc00::/7, fe80::/10)
  if (host.includes(":")) {
    const first = host.split(":")[0];
    if (
      first.startsWith("fc") ||
      first.startsWith("fd") ||
      first.startsWith("fe8") ||
      first.startsWith("fe9") ||
      first.startsWith("fea") ||
      first.startsWith("feb")
    ) {
      return true;
    }
  }

  // IPv4 private/loopback/link-local ranges
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
  }

  return false;
}

export function validatePublicShareUrl(rawUrl: string): UrlValidationResult {
  let trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > APP_CONFIG.maxImportUrlLength) {
    return {
      ok: false,
      code: "INVALID_URL",
      error: "Please enter a valid public share URL.",
    };
  }

  // Auto-prepend https:// if user pasted a bare domain/path like chatgpt.com/share/...
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      code: "INVALID_URL",
      error: "That does not look like a valid URL.",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      code: "INVALID_URL",
      error: "Only HTTPS public share links are supported.",
    };
  }

  if (parsed.username || parsed.password || parsed.port) {
    return {
      ok: false,
      code: "INVALID_URL",
      error: "Share links must not contain credentials or custom ports.",
    };
  }

  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return {
      ok: false,
      code: "PRIVATE_NETWORK",
      error: "Private or local network addresses are not allowed.",
    };
  }

  const rawHost = parsed.hostname.toLowerCase();
  const host = rawHost.replace(/^www\./, "");
  const pathname = parsed.pathname;

  if (CHATGPT_HOSTS.has(rawHost)) {
    if (!SHARE_PATH_REGEX.test(pathname)) {
      return {
        ok: false,
        code: "UNSUPPORTED_URL",
        error:
          "Only public ChatGPT share links (https://chatgpt.com/share/...) are supported.",
      };
    }
    const cleanPath = pathname.replace(/\/+$/, "");
    return {
      ok: true,
      url: `https://${host}${cleanPath}`,
      platform: "chatgpt",
    };
  }

  if (CLAUDE_HOSTS.has(rawHost)) {
    if (!SHARE_PATH_REGEX.test(pathname)) {
      return {
        ok: false,
        code: "UNSUPPORTED_URL",
        error:
          "Only public Claude share links (https://claude.ai/share/...) are supported.",
      };
    }
    const cleanPath = pathname.replace(/\/+$/, "");
    return {
      ok: true,
      url: `https://${host}${cleanPath}`,
      platform: "claude",
    };
  }

  if (GEMINI_HOSTS.has(rawHost)) {
    const validGemini =
      rawHost === "g.co"
        ? GEMINI_GCO_PATH_REGEX.test(pathname)
        : SHARE_PATH_REGEX.test(pathname);
    if (!validGemini) {
      return {
        ok: false,
        code: "UNSUPPORTED_URL",
        error:
          "Only public Gemini share links (https://gemini.google.com/share/... or https://g.co/gemini/share/...) are supported.",
      };
    }
    const cleanPath = pathname.replace(/\/+$/, "");
    return {
      ok: true,
      url: `https://${rawHost}${cleanPath}`,
      platform: "gemini",
    };
  }

  if (GROK_HOSTS.has(rawHost)) {
    const validGrok =
      host === "x.com"
        ? X_GROK_PATH_REGEX.test(pathname)
        : SHARE_PATH_REGEX.test(pathname);
    if (!validGrok) {
      return {
        ok: false,
        code: "UNSUPPORTED_URL",
        error:
          "Only public Grok share links (https://grok.com/share/... or https://x.com/i/grok/share/...) are supported.",
      };
    }
    const cleanPath = pathname.replace(/\/+$/, "");
    return {
      ok: true,
      url: `https://${host}${cleanPath}`,
      platform: "grok",
    };
  }

  return {
    ok: false,
    code: "UNSUPPORTED_URL",
    error:
      "Unsupported link. Supported public share links: ChatGPT, Claude, Gemini, and Grok.",
  };
}
