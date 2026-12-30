"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Eye,
  Link2,
  Loader2,
  RotateCcw,
} from "lucide-react";

interface UrlFormProps {
  isImported: boolean;
  isLoading: boolean;
  messageCount: number;
  importedTitle?: string;
  importedPlatform?: string;
  error: string | null;
  onImportUrl: (url: string) => Promise<void>;
  onImportManual: (text: string) => Promise<void>;
  onOpenMobilePreview: () => void;
  onReset: () => void;
}

export function UrlForm({
  isImported,
  isLoading,
  messageCount,
  importedTitle,
  importedPlatform,
  error,
  onImportUrl,
  onImportManual,
  onOpenMobilePreview,
  onReset,
}: UrlFormProps) {
  const [url, setUrl] = useState("");
  const [manualText, setManualText] = useState("");
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);
  const manualTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleClipboardImport = async () => {
    setClipboardNotice(null);
    if (!navigator.clipboard?.readText) {
      setClipboardNotice("Clipboard access is unavailable here—paste into the box below.");
      manualTextareaRef.current?.focus();
      return;
    }
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (!text) {
        setClipboardNotice("Your clipboard is empty. Copy the conversation first.");
        return;
      }
      setManualText(text);
      await onImportManual(text);
    } catch {
      setClipboardNotice("Clipboard permission denied—paste directly into the box below.");
      manualTextareaRef.current?.focus();
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialUrl = params.get("url");
    if (initialUrl) {
      setUrl(initialUrl);
    }
  }, []);

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onImportUrl(url);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onImportManual(manualText);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base font-bold text-black sm:text-lg">
          Paste Conversation Link
        </h1>

        <div className="flex items-center gap-2">
          {isImported && (
            <button
              type="button"
              onClick={() => {
                setUrl("");
                setManualText("");
                onReset();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#062875]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b1120] transition-colors hover:bg-[#eef2f9]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenMobilePreview}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0b46c4] bg-[#eef2f9] px-3 py-1.5 text-xs font-bold text-[#0b1120] transition-colors hover:bg-[#dce5f7] lg:hidden"
          >
            <Eye className="h-3.5 w-3.5 text-[#0b46c4]" aria-hidden="true" />
            <span>Preview Chat ({messageCount})</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleUrlSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
      >
        <div className="flex-1 rounded-2xl border border-[#062875]/60 bg-[#0b46c4]/95 p-1">
          <label htmlFor="share-url-input" className="sr-only">
            ChatGPT or Claude public share link
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-[#0939a3] bg-white px-3.5 py-2.5">
            <Link2 className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
            <input
              id="share-url-input"
              type="text"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text").trim();
                if (pasted) {
                  e.preventDefault();
                  setUrl(pasted);
                }
              }}
              placeholder="Paste your ChatGPT, Claude, Gemini, or Grok share link..."
              disabled={isLoading}
              className="w-full bg-transparent text-base text-black placeholder:text-gray-400 focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="rounded-2xl border border-[#1254db] bg-[#070b14] p-1 text-xs font-bold text-white shadow-md transition-opacity disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          <span className="flex h-full items-center justify-center gap-2 rounded-xl border border-[#334155] bg-[#070b14] px-5 py-2.5 transition-colors hover:bg-[#1e293b]">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Importing...</span>
              </>
            ) : (
              <span>Import Conversation</span>
            )}
          </span>
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600 sm:text-xs">
        <p>
          Supports: <span className="font-semibold text-black">ChatGPT</span> •{" "}
          <span className="font-semibold text-black">Claude</span> •{" "}
          <span className="font-semibold text-black">Gemini</span> •{" "}
          <span className="font-semibold text-black">Grok</span> • Public Share
          Links
        </p>
        <button
          type="button"
          disabled={isLoading}
          onClick={handleClipboardImport}
          className="inline-flex items-center gap-1 font-semibold text-[#0b46c4] underline-offset-2 hover:underline disabled:opacity-50"
        >
          <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Paste &amp; Import Clipboard</span>
        </button>
      </div>

      {clipboardNotice && (
        <p className="text-xs font-medium text-[#0b46c4]">{clipboardNotice}</p>
      )}

      <form
        id="manual-paste-panel"
        onSubmit={handleManualSubmit}
        className="space-y-2 rounded-2xl border border-[#0b46c4]/30 bg-white p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="manual-paste-input"
            className="text-xs font-bold text-[#0b1120]"
          >
            Or Paste Conversation Text
          </label>
          <span className="font-mono text-[10px] text-gray-500">
            Ctrl/Cmd + Enter to import
          </span>
        </div>
        <textarea
          ref={manualTextareaRef}
          id="manual-paste-input"
          rows={3}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && manualText.trim() && !isLoading) {
              e.preventDefault();
              void onImportManual(manualText);
            }
          }}
          placeholder={"You said:\nWe need to migrate our API to Next.js...\nChatGPT said:\nLet's keep Zod validation and avoid a database for v1..."}
          disabled={isLoading}
          className="no-scrollbar w-full resize-none rounded-xl border border-[#0939a3]/30 bg-[#f8f9fc] p-2.5 text-base text-black placeholder:text-gray-400 focus:border-[#0b46c4] focus:outline-none sm:text-sm"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-gray-500">
            Auto-detects ChatGPT/Claude copy-paste or &quot;You:&quot; / &quot;Assistant:&quot; labels.
          </span>
          <button
            type="submit"
            disabled={isLoading || !manualText.trim()}
            className="rounded-xl bg-[#070b14] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1e293b] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Import Pasted Text
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 sm:text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isImported && !error && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#1e463a]/35 bg-[#e3f5ec] px-3.5 py-2.5 text-xs text-[#1e463a] sm:text-sm"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="font-semibold">
              Import Successful{importedTitle ? `: ${importedTitle}` : ""} ({messageCount}{" "}
              {messageCount === 1 ? "message" : "messages"})
            </span>
          </div>
          {importedPlatform && (
            <span className="rounded-md bg-[#c7ebda] px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
              {importedPlatform}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
