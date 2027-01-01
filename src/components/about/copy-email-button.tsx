"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type CopyStatus = "idle" | "copied" | "error";

export interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

export function CopyEmailButton({ email, className }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("error");
    }

    timeoutRef.current = setTimeout(() => {
      setStatus("idle");
      timeoutRef.current = null;
    }, 2500);
  };

  const announcement =
    status === "copied"
      ? "Email address copied to clipboard."
      : status === "error"
      ? `Could not copy email. Select ${email} to copy manually.`
      : "";

  return (
    <div className="flex flex-col items-end gap-1 shrink-0">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={
          status === "copied"
            ? "Email address copied"
            : status === "error"
            ? "Copy failed"
            : `Copy ${email} to clipboard`
        }
        className={cn(
          "min-h-[44px] min-w-[44px] sm:min-h-[36px] px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background font-mono text-xs uppercase tracking-[0.1em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          status === "idle" &&
            "text-foreground/80 hover:border-foreground/35 hover:text-primary",
          status === "copied" && "text-primary border-primary/40",
          status === "error" && "text-destructive border-destructive/40",
          className
        )}
      >
        {status === "copied" ? (
          <>
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : status === "error" ? (
          <span>Failed</span>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </button>

      {status === "error" && (
        <span className="text-[11px] font-sans text-destructive">
          Select address to copy manually.
        </span>
      )}

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
