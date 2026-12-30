import Link from "next/link";
import { FiGithub, FiLinkedin } from "react-icons/fi";
import { FaXTwitter } from "react-icons/fa6";
import { APP_CONFIG } from "@/lib/config";

export function Footer() {
  return (
    <footer className="cv-auto relative z-10 overflow-hidden border-t border-[#062875]/15 bg-[#f6f6f4] px-4 pb-8 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Centered Brand & Social Icons */}
        <div className="flex flex-col items-center text-center">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[#0b46c4] transition-opacity hover:opacity-85"
          >
            KONVO
          </Link>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#374151]">
            Portable AI conversation context. Extract decisions, preserve
            constraints, and continue your work in any AI session.
          </p>

          {/* Social icon row: LinkedIn, X, GitHub */}
          <div className="mt-5 flex items-center justify-center gap-5 text-[#4b5563]">
            <a
              href={APP_CONFIG.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="transition-colors duration-200 hover:text-[#0b46c4]"
            >
              <FiLinkedin className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href={APP_CONFIG.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              className="transition-colors duration-200 hover:text-[#0b46c4]"
            >
              <FaXTwitter className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href={APP_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="transition-colors duration-200 hover:text-[#0b46c4]"
            >
              <FiGithub className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Oversized faded watermark wordmark */}
        <div
          aria-hidden="true"
          className="mt-10 select-none text-center"
        >
          <span className="block bg-gradient-to-b from-[#0b1120]/15 via-[#0b1120]/8 to-transparent bg-clip-text text-[18vw] font-black uppercase leading-[0.82] tracking-tighter text-transparent sm:text-[15vw] lg:text-[145px]">
            KONVO
          </span>
        </div>

        {/* Horizontal hairline divider with centered floating badge */}
        <div className="relative -mt-3 flex items-center justify-center sm:-mt-5">
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-[#0b46c4]/30 to-transparent"
          />
          <Link
            href="/"
            aria-label="Back to top"
            className="absolute flex h-14 w-14 items-center justify-center rounded-2xl border border-[#1254db]/40 bg-[#0b46c4] shadow-lg shadow-[#0b46c4]/25 ring-4 ring-[#f6f6f4] transition-transform hover:scale-105"
          >
            <svg
              width="30"
              height="30"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M14 17C14 14.7909 15.7909 13 18 13H46C48.2091 13 50 14.7909 50 17V41C50 43.2091 48.2091 45 46 45H31L21 53V45H18C15.7909 45 14 43.2091 14 41V17Z"
                fill="#ffffff"
              />
              <path
                d="M25.5 21.5V36.5"
                stroke="#0b46c4"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M38 21.5L28 29L38 36.5"
                stroke="#0b46c4"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        {/* Bottom copyright & credit row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 text-xs text-[#6b7280] sm:flex-row">
          <p>© 2026 KONVO. All rights reserved.</p>
          <p>
            Crafted by{" "}
            <a
              href={APP_CONFIG.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0b1120] underline-offset-4 transition-colors hover:text-[#0b46c4] hover:underline"
            >
              Saurabh Pandey
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
