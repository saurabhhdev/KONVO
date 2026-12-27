"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCode2, Link2, Sparkles } from "lucide-react";

const STEPS = [
  {
    id: "step-01",
    num: "01",
    title: "Paste Public Share Link",
    description:
      "Drop in a ChatGPT or Claude share URL—or paste copied conversation text directly in one click.",
    img: "/illustrations/step-1.svg",
    alt: "Step 1: Paste public share link or clipboard conversation",
    badge: "URL & Clipboard Ready",
    icon: Link2,
    highlights: ["ChatGPT & Claude share links", "Auto-detects speaker turns", "Zero account login required"],
  },
  {
    id: "step-02",
    num: "02",
    title: "Generate Structured Context",
    description:
      "Extract goals, tech stack, decisions with rationale, constraints, and a ready-to-paste continuation prompt.",
    img: "/illustrations/step-2.svg",
    alt: "Step 2: Generate Zod-validated structured context",
    badge: "Schema Validated",
    icon: Sparkles,
    highlights: ["Preserves facts & constraints", "Flags unknowns honestly", "Explicit user consent first"],
  },
  {
    id: "step-03",
    num: "03",
    title: "Export & Continue Anywhere",
    description:
      "Copy or download clean Markdown and JSON, then pick up right where you left off in any AI tool.",
    img: "/illustrations/step-3.svg",
    alt: "Step 3: Export Markdown and JSON to continue anywhere",
    badge: "Portable Output",
    icon: FileCode2,
    highlights: ["One-click Markdown & JSON", "Works in Gemini, Cursor & Grok", "Cleared on reset or reload"],
  },
] as const;

export function WorkflowSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeStep = STEPS[activeIndex] ?? STEPS[0];
  const ActiveIcon = activeStep.icon;

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      next = (idx + 1) % STEPS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      next = (idx - 1 + STEPS.length) % STEPS.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = STEPS.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="relative z-10 border-t border-dotted border-[#062875]/25 bg-[#f6f6f4] shadow-[0_-30px_70px_rgba(11,17,32,0.12)]">
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 pb-24 pt-24 sm:px-6 sm:pt-28 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial Header + Vertical Step Selector */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#0b46c4]">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-[1.12] tracking-tight text-[#0b1120] sm:text-4xl lg:text-[42px]">
              Three steps from raw thread to{" "}
              <span className="text-[#0b46c4]">portable context.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4b5563]">
              Move decisions, constraints, and momentum between AI sessions without
              re-explaining your project.
            </p>

            <div
              role="tablist"
              aria-label="Workflow steps"
              aria-orientation="vertical"
              className="relative mt-8 space-y-2.5"
            >
              {STEPS.map((step, idx) => {
                const isActive = idx === activeIndex;
                const StepIcon = step.icon;
                return (
                  <div key={step.id}>
                    <button
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`${step.id}-panel`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveIndex(idx)}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-200 ${
                        isActive
                          ? "border-[#0b46c4]/40 bg-white shadow-md shadow-[#062875]/10"
                          : "border-transparent bg-transparent hover:border-[#0b46c4]/15 hover:bg-white/60"
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors ${
                          isActive
                            ? "bg-[#0b46c4] text-white"
                            : "bg-[#0b46c4]/10 text-[#0b46c4] group-hover:bg-[#0b46c4]/20"
                        }`}
                      >
                        {step.num}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-[#0b1120] sm:text-lg">
                            {step.title}
                          </h3>
                          <StepIcon
                            aria-hidden="true"
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive ? "text-[#0b46c4]" : "text-[#9ca3af]"
                            }`}
                          />
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#4b5563]">
                          {step.description}
                        </p>
                      </div>
                    </button>

                    {/* Mobile inline preview so all step images are immediately visible where tapped */}
                    {isActive && (
                      <div className="mt-2 overflow-hidden rounded-2xl border border-[#0b46c4]/20 bg-white p-2 shadow-sm lg:hidden">
                        <img
                          src={step.img}
                          alt={step.alt}
                          className="h-auto w-full rounded-xl object-contain"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Stage Preview Frame with All-Step Thumbnails */}
          <div
            id={`${activeStep.id}-panel`}
            role="tabpanel"
            aria-labelledby={activeStep.id}
            className="hidden lg:col-span-7 lg:block"
          >
            <div className="rounded-3xl border border-[#062875]/55 bg-[#0b46c4]/95 p-1.5 shadow-xl shadow-[#062875]/15">
              <div className="overflow-hidden rounded-[22px] border border-[#0939a3] bg-[#f8f9fc] p-5 sm:p-7">
                {/* Stage Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0b46c4]/15 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0b46c4] text-white">
                      <ActiveIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#0b46c4]">
                        Step {activeStep.num} of 03
                      </p>
                      <p className="text-sm font-bold text-[#0b1120] sm:text-base">
                        {activeStep.title}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#0b46c4]/25 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#0b46c4]">
                    {activeStep.badge}
                  </span>
                </div>

                {/* Main Stage Illustration */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-[#0b46c4]/15 bg-white shadow-sm">
                  <img
                    src={activeStep.img}
                    alt={activeStep.alt}
                    className="h-auto w-full object-contain"
                  />
                </div>

                {/* 3-Step Thumbnail Strip (all 3 images visible at once) */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {STEPS.map((step, idx) => {
                    const isCurrent = idx === activeIndex;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        aria-label={`Preview Step ${step.num}: ${step.title}`}
                        className={`overflow-hidden rounded-xl border bg-white p-1.5 text-left transition-all ${
                          isCurrent
                            ? "border-[#0b46c4] ring-2 ring-[#0b46c4]/25"
                            : "border-[#0b46c4]/15 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={step.img}
                          alt=""
                          className="h-16 w-full rounded-lg object-cover object-top"
                        />
                        <p className="mt-1 truncate font-mono text-[10px] font-bold text-[#0b1120]">
                          {step.num} · {step.title}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Stage Highlights & Action */}
                <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-[#374151]">
                    {activeStep.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-1.5">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-[#0b46c4]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/import"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#070b14] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e293b] sm:text-sm"
                  >
                    <span>Try it now</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
