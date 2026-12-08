"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, LinkIcon } from "@heroicons/react/24/outline";

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement("textarea"), {
    value: text,
  });
  field.setAttribute("readonly", "");
  field.style.cssText =
    "position:fixed;inset-block-start:0;opacity:0;pointer-events:none;";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export default function CopyClientLink({
  slug,
  variant = "compact",
}: {
  slug: string;
  variant?: "compact" | "bar";
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const shareUrl = `${window.location.origin}/@${slug}`;
    if (timerRef.current) clearTimeout(timerRef.current);

    let ok = false;
    try {
      await navigator.clipboard.writeText(shareUrl);
      ok = true;
    } catch {
      ok = legacyCopy(shareUrl);
    }

    setStatus(ok ? "copied" : "failed");
    timerRef.current = setTimeout(() => {
      setStatus("idle");
    }, 2000);
  }

  const label =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Copy failed"
        : variant === "bar"
          ? `Copy /@${slug}`
          : "Copy link";

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy client link for @${slug}`}
        className={
          variant === "bar"
            ? "inline-flex min-h-9 min-w-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            : "inline-flex min-h-8 min-w-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        }
      >
        {status === "copied" ? (
          <CheckIcon
            className="size-4 text-brand-ink"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        ) : (
          <LinkIcon
            className="size-4 text-text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        )}
        <span className={variant === "bar" ? "font-mono text-xs" : ""}>
          {label}
        </span>
      </button>
      <span role="status" className="sr-only">
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Copy failed"
            : ""}
      </span>
    </span>
  );
}
