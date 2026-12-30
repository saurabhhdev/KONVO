interface AgentBrand {
  name: string;
  img: string;
}

const AI_AGENTS: AgentBrand[] = [
  { name: "ChatGPT", img: "/stickers/chatgpt.jpg" },
  { name: "Claude", img: "/stickers/claude.jpg" },
  { name: "Gemini", img: "/stickers/gemini.jpg" },
  { name: "DeepSeek", img: "/stickers/deepseek.jpg" },
  { name: "Grok", img: "/stickers/grok.jpg" },
  { name: "Perplexity", img: "/stickers/perplexity.svg" },
  { name: "Cursor", img: "/stickers/cursor.svg" },
];

export function Hero() {
  // Repeat twice per half so each 50% track exceeds container width for a seamless infinite loop
  const trackItems = [...AI_AGENTS, ...AI_AGENTS];

  return (
    <section className="sticky top-0 z-0 flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#f6f6f4]">
      {/* Soft top-left & bottom-right radial glows (pure gradient on mobile for 60fps scroll, blur on desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-[340px] w-[340px] rounded-full opacity-60 sm:h-[460px] sm:w-[460px] md:opacity-65 md:blur-2xl"
        style={{
          background:
            "radial-gradient(circle, #6b93f8 0%, #a5bffb 45%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-16 h-[360px] w-[360px] rounded-full opacity-60 sm:h-[500px] sm:w-[500px] md:opacity-65 md:blur-2xl"
        style={{
          background:
            "radial-gradient(circle, #6b93f8 0%, #c7d8fd 55%, transparent 72%)",
        }}
      />

      {/* Borderless real-color AI brand watermark icons in the background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* ChatGPT (#10A37F) - Top Left */}
        <svg
          viewBox="0 0 24 24"
          fill="#10A37F"
          className="absolute left-[6%] top-[16%] h-16 w-16 -rotate-12 opacity-[0.16] sm:left-[8%] sm:top-[18%] sm:h-24 sm:w-24 lg:h-28 lg:w-28"
        >
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.896zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>

        {/* Claude (#D97757) - Mid Left */}
        <svg
          viewBox="0 0 24 24"
          fill="#D97757"
          className="absolute left-[4%] top-[44%] hidden h-24 w-24 rotate-12 opacity-[0.17] sm:block md:left-[6%] lg:h-28 lg:w-28"
        >
          <path d="M12 1.5a1.1 1.1 0 0 1 1.07.85l1.62 6.84 5.98-3.68a1.1 1.1 0 0 1 1.52 1.52l-3.68 5.98 6.84 1.62a1.1 1.1 0 0 1 0 2.14l-6.84 1.62 3.68 5.98a1.1 1.1 0 0 1-1.52 1.52l-5.98-3.68-1.62 6.84a1.1 1.1 0 0 1-2.14 0l-1.62-6.84-5.98 3.68a1.1 1.1 0 0 1-1.52-1.52l3.68-5.98-6.84-1.62a1.1 1.1 0 0 1 0-2.14l6.84-1.62-3.68-5.98a1.1 1.1 0 0 1 1.52-1.52l5.98 3.68 1.62-6.84A1.1 1.1 0 0 1 12 1.5z" transform="scale(0.86) translate(2 2)" />
        </svg>

        {/* Perplexity (#20808D) - Lower Left */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#20808D"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute bottom-[20%] left-[8%] h-16 w-16 -rotate-6 opacity-[0.16] sm:bottom-[18%] sm:left-[14%] sm:h-24 sm:w-24"
        >
          <path d="M12 2v20M5 6l7 6 7-6M5 18l7-6 7 6M5 6v12M19 6v12" />
        </svg>

        {/* Gemini (Multi-color) - Top Right */}
        <svg
          viewBox="0 0 24 24"
          className="absolute right-[6%] top-[16%] h-16 w-16 rotate-12 opacity-[0.2] sm:right-[8%] sm:top-[18%] sm:h-24 sm:w-24 lg:h-28 lg:w-28"
        >
          <defs>
            <linearGradient id="geminiBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EA4335" />
              <stop offset="35%" stopColor="#FBBC05" />
              <stop offset="68%" stopColor="#34A853" />
              <stop offset="100%" stopColor="#4285F4" />
            </linearGradient>
          </defs>
          <path
            fill="url(#geminiBgGrad)"
            d="M12 2C12.3 7.4 16.6 11.7 22 12C16.6 12.3 12.3 16.6 12 22C11.7 16.6 7.4 12.3 2 12C7.4 11.7 11.7 7.4 12 2Z"
          />
        </svg>

        {/* Cursor (#0B1120) - Mid Right */}
        <svg
          viewBox="0 0 24 24"
          fill="#0B1120"
          className="absolute right-[4%] top-[44%] hidden h-24 w-24 -rotate-12 opacity-[0.13] sm:block md:right-[6%] lg:h-28 lg:w-28"
        >
          <path d="M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.3L18.7 8 12 11.7 5.3 8 12 4.3zM5 9.8l6 3.3v6.6l-6-3.3V9.8zm8 9.9v-6.6l6-3.3v6.6l-6 3.3z" />
        </svg>

        {/* Grok (#4D6BFE) - Lower Right */}
        <svg
          viewBox="0 0 24 24"
          fill="#4D6BFE"
          className="absolute bottom-[20%] right-[8%] h-16 w-16 rotate-6 opacity-[0.16] sm:bottom-[18%] sm:right-[14%] sm:h-24 sm:w-24"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </div>

      {/* Main hero content */}
      <div className="relative z-10 flex h-full w-full max-w-6xl flex-col items-center justify-center gap-8 px-4 pb-8 pt-20 sm:gap-14 sm:pb-10 sm:pt-28">
        {/* Headline + Action block */}
        <div className="flex flex-col items-center text-center">
          <h1 className="max-w-4xl text-[2.1rem] font-bold uppercase leading-[1.03] tracking-tight text-[#0b1120] sm:text-6xl sm:leading-[0.98] md:text-7xl">
            YOUR CONVERSATIONS.
            <br />
            YOUR CONTEXT.{" "}
            <span className="text-[#0b46c4]">ANY AI.</span>
          </h1>
          <p className="mt-3.5 max-w-xl text-sm font-normal text-[#4b5563] sm:mt-5 sm:text-lg md:text-xl">
            Import your conversations and continue them with any AI, effortlessly.
          </p>
        </div>

        {/* Seamless Infinite AI Agent Brand Marquee */}
        <div className="relative w-full max-w-5xl py-2">
          <p className="mb-4 text-center font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#4b5563]">
            Works across your AI workflow
          </p>

          <div
            aria-label="Supported and target AI platforms"
            className="relative overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            }}
          >
            <div className="animate-marquee items-center py-2">
              {[0, 1].map((half) => (
                <div
                  key={half}
                  aria-hidden={half === 1 ? "true" : undefined}
                  className="flex shrink-0 items-center gap-8 pr-8 sm:gap-14 sm:pr-14"
                >
                  {trackItems.map((agent, idx) => (
                    <div
                      key={`${half}-${idx}-${agent.name}`}
                      className="flex items-center gap-2.5 text-[#0b1120]/85 transition-colors hover:text-[#0b46c4] sm:gap-3"
                    >
                      <img
                        src={agent.img}
                        alt=""
                        width={36}
                        height={36}
                        loading="eager"
                        decoding="async"
                        className="h-7 w-7 rounded-lg object-cover shadow-sm ring-1 ring-black/10 sm:h-9 sm:w-9"
                      />
                      <span className="text-base font-semibold tracking-tight sm:text-xl">
                        {agent.name}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
