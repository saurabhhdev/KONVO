import { describe, expect, it } from "bun:test";
import { contextToJson, contextToMarkdown } from "@/lib/context-export";
import type { StructuredContext } from "@/lib/context-schema";

const SAMPLE_CONTEXT: StructuredContext = {
  project: "KONVO Transfer",
  goal: "Move AI conversations cleanly across tools.",
  techStack: ["Next.js", "TypeScript", "Zod"],
  requirements: ["Validate public share URLs", "Export Markdown and JSON"],
  decisions: [
    {
      decision: "Use Next.js App Router with Zod",
      rationale: "Keeps API keys server-side and validates inputs.",
    },
  ],
  constraints: ["No database in v1"],
  currentState: "Core import pipeline implemented.",
  openQuestions: ["Which LLM provider will be configured in production?"],
  nextSteps: ["Run E2E tests and deploy."],
  continuationPrompt:
    "Continue KONVO Transfer using Next.js, TypeScript, and Zod without a database in v1.",
  meta: {
    sourcePlatform: "chatgpt",
    messageCount: 4,
    generatedAt: "2026-12-24T12:00:00.000Z",
    provider: "mock",
    isMock: true,
  },
};

describe("context export", () => {
  it("serializes structured context to Markdown", () => {
    const md = contextToMarkdown(SAMPLE_CONTEXT);
    expect(md).toContain("# Context Transfer: KONVO Transfer");
    expect(md).toContain("## Tech Stack & Tools");
    expect(md).toContain("## Ready-to-Paste Continuation Prompt");
    expect(md).toContain("Use Next.js App Router with Zod");
    expect(md).toContain("Local Mock Mode");
  });

  it("serializes structured context to valid JSON", () => {
    const json = contextToJson(SAMPLE_CONTEXT);
    const parsed = JSON.parse(json) as StructuredContext;
    expect(parsed.project).toBe("KONVO Transfer");
    expect(parsed.techStack).toEqual(["Next.js", "TypeScript", "Zod"]);
    expect(parsed.decisions).toHaveLength(1);
    expect(parsed.meta.isMock).toBe(true);
  });
});
