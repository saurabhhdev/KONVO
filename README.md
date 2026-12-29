# KONVO

**Portable AI conversation context.** KONVO turns public AI share links or pasted chat transcripts into clean, structured, continuation-ready context — so you can switch between ChatGPT, Claude, Gemini, Grok, or Cursor without starting over.

Repository: [github.com/saurabhhdev/KONVO](https://github.com/saurabhhdev/KONVO) · Portfolio: [saurabhhdev.vercel.app](https://saurabhhdev.vercel.app)

![KONVO landing page](public/konvo-preview.png)

---

## How it works

```
  Share URL / Paste               /api/import                    /api/generate
  ChatGPT · Claude   ─────►  SSRF check + HTML parse  ─────►  Consent-gated LLM
  Gemini  · Grok             (+ headless fallback)            (Zod schema output)
        │                                                            │
        ▼                                                            ▼
  Conversation Preview                                  Markdown · JSON · Prompt
  (in-memory only)                                      ready for your next AI
```

1. **Paste a public share link** from ChatGPT, Claude, Gemini, or Grok — or paste conversation text directly into the always-visible manual box.
2. **`/api/import`** validates the URL (HTTPS-only, allowlisted hosts, private-IP/SSRF protection), fetches the page, and parses speaker turns. If a platform serves a client-side shell, it falls back to headless Chromium (`playwright` locally, `@sparticuz/chromium` + `playwright-core` in serverless).
3. **Review & consent:** You inspect the parsed conversation preview and check the explicit consent box before anything is sent to an AI model.
4. **`/api/generate`** extracts a Zod-validated handoff brief (`project`, `goal`, `techStack`, `requirements`, `decisions` with rationale, `constraints`, `currentState`, `openQuestions`, `nextSteps`, and `continuationPrompt`).
5. **Export anywhere:** Copy or download clean **Markdown** or **JSON** and pick up right where you left off.

![KONVO import workspace and structured context output](public/import-preview.png)

## Features

- 🔗 **Multi-platform share links** — ChatGPT (`chatgpt.com/share/*`, `chat.openai.com/share/*`), Claude (`claude.ai/share/*`), Gemini (`gemini.google.com/share/*`, `g.co/gemini/share/*`), and Grok (`grok.com/share/*`, `x.com/i/grok/share/*`)
- 📋 **Always-ready manual fallback** — paste raw transcripts or use **Paste & Import Clipboard** if a site blocks automated fetching
- 🌐 **Serverless headless fallback** — `@sparticuz/chromium` + `playwright-core` for client-rendered share pages on Vercel
- 🧠 **Structured extraction** — preserves decisions, rationale, constraints, and open questions without inventing facts
- 📦 **One-click exports** — Copy Markdown, Copy JSON, Download `.md`, and Download `.json`
- 🔒 **Stateless & privacy-first** — no database, no accounts, no server-side logging; cleared on Reset or reload

## Tech stack

| | |
|---|---|
| Framework | **Next.js 15** (App Router) · **React 19** · **TypeScript** |
| Styling | **Tailwind CSS v4**, `lucide-react`, `react-icons`, Bricolage Grotesque |
| Parsing | **Cheerio** + **Playwright** / **`@sparticuz/chromium`** |
| Validation | **Zod** (URL allowlist, request schemas, structured context output) |
| AI Providers | **Google Gemini** (`gemini-3.8-flash` / `3.5-flash-lite`), **OpenAI**, **Anthropic**, or local **Mock Mode** |
| Runtime & Tests | **Bun** (`bun test` unit & integration suites) |

## Project structure

```
src/
  app/
    page.tsx                  Landing page (Hero, Workflow, Features, FAQ, Footer)
    import/page.tsx           Import & context extraction workspace
    icon.svg                  KONVO brand favicon
    api/
      import/route.ts         URL validation, bounded fetch, platform adapters, Chromium fallback
      generate/route.ts       Consent-checked LLM extraction + Zod validation
  components/
    header/ hero/ workflow/   Landing page sections
    features/ faq/ footer/
    import/                   UrlForm, Preview, GeneratePanel, ExportBar
  lib/
    adapters/                 chatgpt.ts, claude.ts, gemini.ts, grok.ts, manual.ts, browser-fallback.ts
    model/provider.ts         Gemini / OpenAI / Anthropic / Mock provider routing
    validation/               url.ts (SSRF & platform allowlist), rate-limit.ts
    context-schema.ts         Zod schemas + Markdown/JSON serializers
tests/
  unit/                       url-validation, adapters, context-export tests
  integration/                API route integration tests
```

## Local development

```bash
bun install
cp .env.example .env.local   # leave LLM_PROVIDER=mock for offline dev, or set gemini/openai/anthropic
bun run dev                  # http://localhost:3000
```

### Environment variables

See `.env.example` for the full template:

| Variable | What it is |
|---|---|
| `LLM_PROVIDER` | `mock` (default, no API calls), `gemini`, `openai`, or `anthropic` |
| `GEMINI_API_KEY` | Google AI Studio API key (when `LLM_PROVIDER=gemini`) |
| `GEMINI_MODEL` | Optional Gemini model override (defaults to `gemini-3.8-flash`) |
| `OPENAI_API_KEY` | OpenAI API key (when `LLM_PROVIDER=openai`) |
| `ANTHROPIC_API_KEY` | Anthropic API key (when `LLM_PROVIDER=anthropic`) |

> On `LLM_PROVIDER=mock`, generation runs locally without external network calls and labels output as `MOCK MODE (LOCAL)`.

## Tests & build

```bash
bun run typecheck
bun test tests/unit tests/integration
bun run build
```

## Deploy to Vercel

1. Push to GitHub and **Import** the repo at [vercel.com/new](https://vercel.com/new).
2. Add `LLM_PROVIDER` and your provider API key (`GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY`) in **Environment Variables**.
3. Deploy — `next.config.ts` bundles `@sparticuz/chromium` for `/api/import` automatically.

## Notes & limitations

- Some AI platforms intermittently gate automated server fetches behind Cloudflare or login walls; when that happens, KONVO surfaces the manual paste box so you can copy-paste the thread directly.
- Conversations are kept strictly in browser memory for the active session and are not persisted across reloads.
