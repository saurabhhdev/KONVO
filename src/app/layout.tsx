import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KONVO — Your Conversations. Your Context. Any AI.",
  description:
    "Import public AI conversations from ChatGPT, Claude, Gemini, or Grok and export clean, structured, continuation-ready context for any AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#f6f6f4] text-[#0b1120] antialiased">
        {children}
      </body>
    </html>
  );
}
