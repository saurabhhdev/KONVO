export const APP_CONFIG = {
  name: "KONVO",
  githubUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/saurabhhdev/kontext",
  linkedinUrl:
    process.env.NEXT_PUBLIC_LINKEDIN_URL ||
    "https://www.linkedin.com/in/saurabh-pandey-685347384/",
  xUrl: process.env.NEXT_PUBLIC_X_URL || "https://x.com/saurabhhdev",
  portfolioUrl:
    process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://saurabhhdev.vercel.app",
  maxImportUrlLength: 2048,
  maxFetchBytes: 2 * 1024 * 1024, // 2 MB
  fetchTimeoutMs: 10000,
  maxMessagesForGeneration: 120,
  maxTotalCharsForGeneration: 60000,
} as const;
