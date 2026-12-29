import type { SupportedPlatform } from "@/lib/validation/url";
import { isPrivateOrLocalHostname } from "@/lib/validation/url";

export type RenderShareResult =
  | { ok: true; html: string }
  | { ok: false; blocked: boolean };

async function launchHeadlessBrowser() {
  const isServerless = Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT
  );

  if (!isServerless) {
    try {
      const { chromium } = await import("playwright");
      return await chromium.launch({ headless: true });
    } catch {
      // Fall back to @sparticuz/chromium + playwright-core
    }
  }

  const chromiumPkg = await import("@sparticuz/chromium");
  const { chromium } = await import("playwright-core");
  return await chromium.launch({
    args: chromiumPkg.default.args,
    executablePath: await chromiumPkg.default.executablePath(),
    headless: true,
  });
}

export async function renderSharePageHtml(
  url: string,
  platform: SupportedPlatform
): Promise<RenderShareResult> {
  let browser: Awaited<ReturnType<typeof launchHeadlessBrowser>> | null = null;

  try {
    browser = await launchHeadlessBrowser();

    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    });
    const page = await context.newPage();

    // Block media/fonts/images and private network requests
    await page.route("**/*", async (route) => {
      const req = route.request();
      try {
        const parsed = new URL(req.url());
        if (isPrivateOrLocalHostname(parsed.hostname)) {
          await route.abort();
          return;
        }
      } catch {
        await route.abort();
        return;
      }

      const type = req.resourceType();
      if (type === "image" || type === "media" || type === "font") {
        await route.abort();
        return;
      }
      await route.continue();
    });

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });

    const title = (await page.title()).toLowerCase();
    if (
      title.includes("just a moment") ||
      title.includes("attention required")
    ) {
      return { ok: false, blocked: true };
    }

    const selectorMap: Record<SupportedPlatform, string> = {
      chatgpt:
        "[data-message-author-role], article[data-testid^='conversation-turn'], main [id]",
      claude:
        "[data-testid='user-message'], [data-testid='assistant-message'], .font-user-message, .font-claude-message",
      gemini:
        "user-query, model-response, .user-query-container, .model-response-text, [data-test-id='user-query'], [data-test-id='model-response']",
      grok:
        "[data-testid='message'], [data-message-author-role], .message-bubble, main article",
    };
    const selector = selectorMap[platform];

    try {
      await page.waitForSelector(selector, { timeout: 14000 });
    } catch {
      // Check if a bot-check interstitial appeared after initial load
      const afterTitle = (await page.title()).toLowerCase();
      if (
        afterTitle.includes("just a moment") ||
        afterTitle.includes("attention required")
      ) {
        return { ok: false, blocked: true };
      }
    }

    return { ok: true, html: await page.content() };
  } catch {
    return { ok: false, blocked: false };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
