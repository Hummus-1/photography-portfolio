"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";

interface LenisInstance {
  scrollTo: (
    target: number,
    options?: { duration?: number; immediate?: boolean }
  ) => void;
}

const FOOTER_LINKS = [
  { href: "/", label: "Exhibition", match: (p: string) => p === "/" },
  {
    href: "/destinations",
    label: "Spatial Index",
    match: (p: string) => p.startsWith("/destinations"),
  },
  {
    href: "/how-it-works",
    label: "How It Works",
    match: (p: string) => p === "/how-it-works",
  },
  { href: "/about", label: "About", match: (p: string) => p === "/about" },
];

export function Footer() {
  const pathname = usePathname() ?? "";
  const prefersReducedMotion = useReducedMotion();
  const year = new Date().getFullYear();

  const handleScrollToTop = () => {
    const lenis =
      typeof window !== "undefined"
        ? (window as unknown as { lenis?: LenisInstance }).lenis
        : undefined;

    if (lenis && typeof lenis.scrollTo === "function") {
      lenis.scrollTo(
        0,
        prefersReducedMotion ? { immediate: true } : { duration: 1.0 }
      );
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <footer className="mt-auto w-full border-t border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-12">
        {/* Top Colophon Band: Brand Lockup & Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8 pb-7 sm:pb-8 border-b border-border">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 self-start lg:self-auto min-h-[44px] sm:min-h-0 py-1 -my-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Logo
              size={22}
              animated={!prefersReducedMotion}
              aria-hidden="true"
              aria-label={undefined}
              className="text-foreground shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-serif text-base font-bold tracking-wider text-foreground group-hover:text-foreground/85 transition-colors leading-tight">
                DANI&apos;S STILLS
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground group-hover:text-primary transition-colors leading-none mt-0.5">
                Visual Archive
              </span>
            </div>
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-mono uppercase tracking-[0.12em]"
          >
            {FOOTER_LINKS.map((item) => {
              const isActive = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative min-h-[44px] sm:min-h-0 inline-flex items-center py-2.5 sm:py-1 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-200 ${
                    isActive
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="hidden sm:block absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </Link>
              );
            })}

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-3.5 w-px bg-border"
            />

            <a
              href="https://www.danigh.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 py-2.5 sm:py-1 text-muted-foreground hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-200"
            >
              <span>danigh.dev</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none shrink-0"
              />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </nav>
        </div>

        {/* Bottom Ledger Band: Copyright, TDM Reservation & Back-to-Top */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] font-mono text-muted-foreground">
          <div className="flex flex-col md:flex-row md:items-center gap-y-1 gap-x-3 tracking-[0.02em]">
            <span className="tabular-nums">
              © {year} Daniel García. All Rights Reserved.
            </span>
            <span
              aria-hidden="true"
              className="hidden md:inline text-foreground/25"
            >
              ·
            </span>
            <span>No AI Training / Text &amp; Data Mining Reserved</span>
          </div>

          <button
            type="button"
            onClick={handleScrollToTop}
            aria-label="Scroll back to top"
            className="group self-start sm:self-auto inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] px-3.5 py-1.5 rounded-full border border-border bg-background text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground hover:border-foreground/30 active:translate-y-px focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all cursor-pointer shrink-0"
          >
            <span>Top</span>
            <ArrowUp
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
