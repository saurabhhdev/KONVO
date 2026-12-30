"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Which AI platforms are supported in v1?",
    a: "KONVO supports public share links from ChatGPT (chatgpt.com/share/... or chat.openai.com/share/...) and Claude (claude.ai/share/...). Once exported, you can paste the generated Markdown or JSON into any AI tool—including Gemini, Cursor, Perplexity, Grok, or Copilot.",
  },
  {
    q: "What if a share link is blocked or fails to import?",
    a: "Some platforms occasionally block automated server-side fetches with bot-protection checks or require client-side rendering. When that happens, KONVO automatically surfaces the Manual paste fallback so you can paste the conversation text directly and still extract structured context.",
  },
  {
    q: "Are my conversations stored or logged?",
    a: "No. KONVO has no database or user accounts in v1. Imported messages and generated context live only in your browser memory and are cleared when you click Reset or reload the page.",
  },
  {
    q: "When is conversation content sent to an AI model?",
    a: "Only after you review the imported preview, check the explicit consent box, and click Generate Context. In local development with LLM_PROVIDER=mock, extraction runs locally without calling an external provider and is labeled as Mock Mode.",
  },
  {
    q: "What is included in the exported context?",
    a: "Every export captures the project summary, goal, requirements, decisions with rationale, constraints, current state, open questions, and next steps—available as both clean Markdown (.md) and structured JSON (.json).",
  },
] as const;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="cv-auto relative z-10 border-t border-[#062875]/15 bg-[#f6f6f4] px-4 pb-16 pt-14 text-[#0b1120] sm:px-6 sm:pb-24 sm:pt-24 lg:px-8"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#0b46c4]">
            FAQ
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0b1120] sm:text-4xl lg:text-5xl">
            Common <span className="text-[#0b46c4]">questions.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-[#4b5563]">
            Everything you need to know about importing, processing, and exporting
            your AI context.
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const num = String(idx + 1).padStart(2, "0");
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#0b46c4]/25 bg-white shadow-sm transition-colors hover:border-[#0b46c4]/55"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold tracking-[0.16em] text-[#0b46c4]">
                      {num}
                    </span>
                    <span className="text-base font-semibold text-[#0b1120] sm:text-lg">
                      {item.q}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-[#0b46c4] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#0b46c4]/15 bg-[#f8f9fc]/70 px-5 pb-4 pl-12 pt-3 text-sm leading-relaxed text-[#4b5563] sm:text-base">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
