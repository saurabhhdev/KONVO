# KONVO

Turn public AI conversation share links or pasted chat transcripts into clean, structured, continuation-ready context for any AI.

- **Repository:** <https://github.com/saurabhhdev/KONVO>
- **Portfolio:** <https://saurabhhdev.vercel.app/>

![KONVO landing page preview](public/konvo-preview.png)

## What it does

Switching between AI assistants mid-project usually means re-explaining your goals, decisions, and constraints from scratch. KONVO imports a conversation, lets you review the parsed turns, and extracts a portable handoff brief you can copy or download as Markdown or JSON.

- **Public share-link import** — supports ChatGPT (`chatgpt.com/share/...`, `chat.openai.com/share/...`), Claude (`claude.ai/share/...`), Gemini (`gemini.google.com/share/...`, `g.co/gemini/share/...`), and Grok (`grok.com/share/...`, `x.com/i/grok/share/...`).
- **Headless fallback & manual paste** — automatically falls back to headless Chromium (`playwright` locally, `@sparticuz/chromium` + `playwright-core` in serverless) for client-rendered pages, with an always-available manual paste & clipboard box when a platform blocks automated fetching.
- **Structured context extraction** — captures `project`, `goal`, `techStack`, `requirements`, `decisions` (with rationale), `constraints`, `currentState`, `openQuestions`, `nextSteps`, and a ready-to-paste `continuationPrompt`, all validated with Zod.
- **Portable exports** — one-click **Copy Markdown**, **Copy JSON**, **Download `.md`**, and **Download `.json`**.

## Privacy & security

- **Stateless by default** — no database or user accounts; imported threads and generated briefs stay in browser memory and clear on **Reset** or page reload.
- **Explicit consent** — conversation text is only sent to the configured AI provider after you review the imported preview and confirm consent.
- **SSRF & size guards** — HTTPS-only URL validation, private/loopback IP blocking, bounded fetches, and server-only API keys.

## Built with

**Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zod**, **Cheerio**, **Playwright / `@sparticuz/chromium`**, and **Bun**.

## Run locally

1. **Install dependencies**

   ```bash
   bun install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   By default, `LLM_PROVIDER=mock` runs locally without external API calls and labels generated output as `MOCK MODE (LOCAL)`. To use a live model, set `LLM_PROVIDER` to `gemini`, `openai`, or `anthropic` and add the corresponding server-side API key (`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY`).

3. **Start the development server**

   ```bash
   bun run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Tests & build

```bash
bun run typecheck
bun test tests/unit tests/integration
bun run build
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Add `LLM_PROVIDER` and your provider API key (`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY`) in the Vercel Environment Variables dashboard.
4. Deploy.
