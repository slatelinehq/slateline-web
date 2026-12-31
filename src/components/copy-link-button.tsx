"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

type CopyLinkButtonProps = {
  path: string;
  label?: string;
  copiedLabel?: string;
  size?: "sm" | "md";
};

export function CopyLinkButton({
  path,
  label = "Share link",
  copiedLabel = "Copied",
  size = "md",
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const fullUrl =
      typeof window !== "undefined"
        ? new URL(path, window.location.origin).toString()
        : path;

    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback prompt-free copy via hidden textarea
      try {
        const area = document.createElement("textarea");
        area.value = fullUrl;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.focus();
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } catch {
        setCopied(false);
      }
    }
  }

  const sizeClasses =
    size === "sm"
      ? "min-h-11 px-3 text-xs sm:min-h-8"
      : "min-h-11 px-4 text-sm sm:min-h-9";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border font-medium whitespace-nowrap transition-colors ${sizeClasses} ${
        copied
          ? "border-success-border bg-success-bg text-success"
          : "border-border bg-background text-foreground hover:border-border-strong"
      }`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Share2 className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
