"use client";

import React, { useId, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { DuotoneAtmosphere } from "@/components/darkroom";
import { ViewfinderBrackets } from "@/components/ui/viewfinder-brackets";

export interface PageHeroMetric {
  value: string | number;
  label: string;
}

export type PageHeroVariant =
  | "aperture-dial"
  | "ground-glass"
  | "film-rebate"
  | "enlarger-ruled"
  | "lens-vernier";

export const PAGE_HERO_VARIANTS: {
  id: PageHeroVariant;
  shortLabel: string;
  label: string;
}[] = [
  { id: "aperture-dial", shortLabel: "Aperture", label: "Optical Aperture Iris" },
  { id: "ground-glass", shortLabel: "Ground-Glass", label: "Rangefinder Ground-Glass" },
  { id: "film-rebate", shortLabel: "Film Rebate", label: "35mm Film Rebate" },
  { id: "enlarger-ruled", shortLabel: "Easel", label: "Enlarger Broadsheet" },
  { id: "lens-vernier", shortLabel: "Vernier", label: "Lens Barrel Vernier" },
];

export interface PageHeroProps {
  title: string;
  subtitle?: string;
  metrics?: PageHeroMetric[];
  variant?: PageHeroVariant;
  bottomSlot?: React.ReactNode;
  accent?: string;
  secondary?: string;
  glowOpacity?: number;
  isLight?: boolean;
  className?: string;
}

function splitTitleForItalic(title: string): { lead: string; tail: string | null } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return { lead: title.trim(), tail: null };
  }
  return {
    lead: words.slice(0, -1).join(" "),
    tail: words[words.length - 1],
  };
}

interface InternalHeroProps {
  title: string;
  subtitle?: string;
  metrics: PageHeroMetric[];
  bottomSlot?: React.ReactNode;
  accent: string;
  secondary: string;
  glowOpacity: number;
  isLight: boolean;
  className?: string;
}

const F_STOP_MARKS = [
  { angle: -120, label: "1.4" },
  { angle: -90, label: "2" },
  { angle: -60, label: "2.8" },
  { angle: -30, label: "4" },
  { angle: 0, label: "5.6" },
  { angle: 30, label: "8" },
  { angle: 60, label: "11" },
  { angle: 90, label: "16" },
  { angle: 120, label: "22" },
];

const IRIS_BLADES = Array.from({ length: 8 }, (_, idx) => {
  const angle1 = ((idx * 45 - 90) * Math.PI) / 180;
  const angle2 = (((idx + 2.35) * 45 - 90) * Math.PI) / 180;
  return {
    id: idx,
    x1: Number((180 + 98 * Math.cos(angle1)).toFixed(2)),
    y1: Number((140 + 98 * Math.sin(angle1)).toFixed(2)),
    x2: Number((180 + 44 * Math.cos(angle2)).toFixed(2)),
    y2: Number((140 + 44 * Math.sin(angle2)).toFixed(2)),
  };
});

const DIAL_TICKS = Array.from({ length: 72 }, (_, idx) => {
  const deg = idx * 5;
  const rad = ((deg - 90) * Math.PI) / 180;
  const isMajor = deg % 30 === 0;
  const isMid = deg % 15 === 0;
  const rOuter = 122;
  const rInner = isMajor ? 111 : isMid ? 115 : 118;
  return {
    deg,
    isMajor,
    x1: Number((180 + rOuter * Math.cos(rad)).toFixed(2)),
    y1: Number((140 + rOuter * Math.sin(rad)).toFixed(2)),
    x2: Number((180 + rInner * Math.cos(rad)).toFixed(2)),
    y2: Number((140 + rInner * Math.sin(rad)).toFixed(2)),
  };
});

/* -------------------------------------------------------------------------- */
/* 1. Optical Aperture Iris                                                   */
/* -------------------------------------------------------------------------- */
function ApertureDialHero({
  title,
  subtitle,
  metrics,
  bottomSlot,
  accent,
  secondary,
  glowOpacity,
  isLight,
  className,
}: InternalHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { lead, tail } = splitTitleForItalic(title);

  const pointerX = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const dialRotate = useTransform(smoothX, [0, 1], [-12, 12]);
  const innerRotate = useTransform(smoothX, [0, 1], [16, -16]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    pointerX.set((e.clientX - rect.left) / rect.width);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className={cn(
        "relative w-full overflow-hidden border-b border-border bg-background",
        className
      )}
    >
      <DuotoneAtmosphere
        accent={accent}
        secondary={secondary}
        opacity={glowOpacity * 0.65}
        secondaryOpacity={isLight ? glowOpacity * 0.3 : glowOpacity * 0.45}
        primaryAt="78% 44%"
        secondaryAt="14% 20%"
      />

      {/* Subtle watermark on compact viewports */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 top-4 lg:hidden opacity-[0.14] text-foreground"
      >
        <svg width="220" height="220" viewBox="0 0 360 280" fill="none">
          <circle cx="180" cy="140" r="122" stroke="currentColor" strokeWidth="1" />
          <circle cx="180" cy="140" r="98" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 4" />
          <circle cx="180" cy="140" r="44" stroke={accent} strokeWidth="1.2" />
        </svg>
      </div>

      <div
        className={cn(
          "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-9 sm:pt-12",
          bottomSlot ? "pb-0" : "pb-9 sm:pb-12"
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-7">
            <h1 className="font-serif text-[clamp(2.85rem,6.4vw,4.85rem)] font-bold tracking-[-0.028em] leading-[1.0] text-foreground text-balance">
              {lead}
              {tail ? (
                <>
                  {" "}
                  <span className="italic font-normal text-foreground/75">{tail}</span>
                </>
              ) : null}
            </h1>

            {metrics.length > 0 && (
              <div className="mt-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums">
                {metrics.map((metric, idx) => (
                  <React.Fragment key={`${metric.label}-${idx}`}>
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block h-3 w-px bg-border shrink-0"
                      />
                    )}
                    <span className="inline-flex items-baseline gap-1.5">
                      {idx === 0 && (
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-block size-1.5 rounded-full shrink-0 self-center mr-1.5"
                          style={{ backgroundColor: accent }}
                        />
                      )}
                      <span className="font-semibold text-foreground">{metric.value}</span>
                      <span className="text-muted-foreground">{metric.label}</span>
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {subtitle && (
              <p className="mt-4 max-w-[54ch] font-sans text-sm sm:text-base leading-relaxed text-foreground/75">
                {subtitle}
              </p>
            )}
          </div>

          <div
            aria-hidden="true"
            className="hidden lg:flex lg:col-span-5 items-center justify-end"
          >
            <svg
              viewBox="0 0 360 280"
              className="w-full max-w-[330px] h-auto text-foreground select-none"
              fill="none"
            >
              {/* Outer optical barrel & f-stop marks */}
              <circle
                cx="180"
                cy="140"
                r="130"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
              <circle
                cx="180"
                cy="140"
                r="122"
                stroke="currentColor"
                strokeOpacity="0.24"
                strokeWidth="1"
              />
              <circle
                cx="180"
                cy="140"
                r="98"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
              <circle
                cx="180"
                cy="140"
                r="74"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="0.85"
                strokeDasharray="3 4"
              />

              {/* Index diamond at 12 o'clock */}
              <polygon points="180,6 176,13 184,13" fill={accent} />

              {/* Rotating dial ring with ticks and f-stops */}
              <motion.g
                style={{
                  rotate: prefersReducedMotion ? 0 : dialRotate,
                  transformOrigin: "180px 140px",
                }}
              >
                {DIAL_TICKS.map((t) => (
                  <line
                    key={t.deg}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke="currentColor"
                    strokeOpacity={t.isMajor ? 0.55 : 0.22}
                    strokeWidth={t.isMajor ? 1.2 : 0.75}
                  />
                ))}

                {F_STOP_MARKS.map((mark) => {
                  const rad = ((mark.angle - 90) * Math.PI) / 180;
                  const x = 180 + 107 * Math.cos(rad);
                  const y = 140 + 107 * Math.sin(rad);
                  return (
                    <text
                      key={mark.label}
                      x={x}
                      y={y + 3}
                      textAnchor="middle"
                      fill="currentColor"
                      fillOpacity={mark.label === "5.6" ? 0.9 : 0.52}
                      fontSize="8.5"
                      fontFamily="var(--font-geist-mono), ui-monospace, monospace"
                      fontWeight={mark.label === "5.6" ? 600 : 400}
                    >
                      {mark.label}
                    </text>
                  );
                })}
              </motion.g>

              {/* Inner rotating 8-blade iris */}
              <motion.g
                style={{
                  rotate: prefersReducedMotion ? 0 : innerRotate,
                  transformOrigin: "180px 140px",
                }}
              >
                {IRIS_BLADES.map((blade) => (
                  <line
                    key={blade.id}
                    x1={blade.x1}
                    y1={blade.y1}
                    x2={blade.x2}
                    y2={blade.y2}
                    stroke="currentColor"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                  />
                ))}
                <circle
                  cx="180"
                  cy="140"
                  r="44"
                  stroke={accent}
                  strokeOpacity="0.7"
                  strokeWidth="1.35"
                />
                <circle
                  cx="180"
                  cy="140"
                  r="18"
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="0.85"
                />
                <line
                  x1="173"
                  y1="140"
                  x2="187"
                  y2="140"
                  stroke={accent}
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
                <line
                  x1="180"
                  y1="133"
                  x2="180"
                  y2="147"
                  stroke={accent}
                  strokeOpacity="0.6"
                  strokeWidth="1"
                />
              </motion.g>
            </svg>
          </div>
        </div>

        {bottomSlot ? (
          <div className="mt-7 sm:mt-8 pt-1.5 border-t border-border">{bottomSlot}</div>
        ) : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Rangefinder Ground-Glass Chamber                                        */
/* -------------------------------------------------------------------------- */
function GroundGlassHero({
  title,
  subtitle,
  metrics,
  bottomSlot,
  accent,
  secondary,
  glowOpacity,
  isLight,
  className,
}: InternalHeroProps) {
  return (
    <section
      className={cn(
        "relative w-full overflow-hidden border-b border-border bg-background",
        className
      )}
    >
      <DuotoneAtmosphere
        accent={accent}
        secondary={secondary}
        opacity={glowOpacity * 0.55}
        secondaryOpacity={isLight ? glowOpacity * 0.25 : glowOpacity * 0.38}
        primaryAt="50% 30%"
        secondaryAt="85% 75%"
      />

      <div
        className={cn(
          "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-7 sm:pt-9",
          bottomSlot ? "pb-0" : "pb-8 sm:pb-10"
        )}
      >
        <div className="relative rounded-2xl border border-border/90 bg-card/35 px-6 sm:px-12 md:px-16 py-8 sm:py-10 overflow-hidden">
          <ViewfinderBrackets
            color={accent}
            mode="static"
            className="absolute inset-3.5 sm:inset-5"
          />

          {/* Subtle Split-Prism Focusing Screen Background */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 260"
            className="pointer-events-none absolute inset-0 w-full h-full text-foreground opacity-[0.11]"
            fill="none"
          >
            <circle cx="300" cy="130" r="88" stroke="currentColor" strokeWidth="1" />
            <circle
              cx="300"
              cy="130"
              r="62"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeDasharray="2 3"
            />
            <line x1="170" y1="130" x2="430" y2="130" stroke="currentColor" strokeWidth="0.85" />
            <line x1="300" y1="18" x2="300" y2="242" stroke="currentColor" strokeWidth="0.85" />
            <line x1="20" y1="130" x2="48" y2="130" stroke="currentColor" strokeWidth="1" />
            <line x1="552" y1="130" x2="580" y2="130" stroke="currentColor" strokeWidth="1" />
          </svg>

          {/* Right-edge vertical exposure scale */}
          <div
            aria-hidden="true"
            className="hidden md:flex flex-col items-end gap-1.5 absolute right-6 top-1/2 -translate-y-1/2 font-mono text-[9px] tracking-widest text-muted-foreground/70 select-none pointer-events-none"
          >
            <span>+2</span>
            <span className="w-2 h-px bg-border" />
            <span>+1</span>
            <span className="w-3 h-px" style={{ backgroundColor: accent }} />
            <span className="font-semibold" style={{ color: accent }}>
              0
            </span>
            <span className="w-2 h-px bg-border" />
            <span>-1</span>
            <span className="w-2 h-px bg-border" />
            <span>-2</span>
          </div>

          <div className="relative z-10 text-center max-w-3xl mx-auto">
            <h1 className="font-serif text-[clamp(2.85rem,6.5vw,4.9rem)] font-bold tracking-[-0.03em] leading-[1.0] text-foreground text-balance">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3.5 max-w-[54ch] mx-auto font-sans text-sm sm:text-base leading-relaxed text-foreground/75">
                {subtitle}
              </p>
            )}

            {metrics.length > 0 && (
              <div className="mt-6 pt-4 border-t border-border/80 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-items-center sm:justify-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.15em] tabular-nums">
                {metrics.map((metric, idx) => (
                  <React.Fragment key={`${metric.label}-${idx}`}>
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="hidden sm:inline-block size-1 rounded-full bg-border shrink-0"
                      />
                    )}
                    <span className="inline-flex items-baseline gap-1.5">
                      <span className="font-semibold text-foreground">{metric.value}</span>
                      <span className="text-muted-foreground">{metric.label}</span>
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>

        {bottomSlot ? <div className="mt-4">{bottomSlot}</div> : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. 35mm Film Rebate & Step Wedge                                           */
/* -------------------------------------------------------------------------- */
const STEP_WEDGE_TONES = [
  "#0c0d0e",
  "#22252a",
  "#454a54",
  "#6e737d",
  "#9ca0a8",
  "#cdc8be",
  "#f0ede6",
];

function SprocketTrack({
  position,
  patternId,
}: {
  position: "top" | "bottom";
  patternId: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-full h-5 sm:h-6 bg-muted/55 dark:bg-card/75 overflow-hidden select-none",
        position === "top" ? "border-b border-border" : "border-t border-border"
      )}
    >
      <svg className="w-full h-full text-background" preserveAspectRatio="none">
        <defs>
          <pattern
            id={patternId}
            width="28"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <rect
              x="6"
              y="7"
              width="15"
              height="10"
              rx="2"
              fill="currentColor"
              stroke="var(--border)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

function FilmRebateHero({
  title,
  subtitle,
  metrics,
  bottomSlot,
  accent,
  secondary,
  glowOpacity,
  isLight,
  className,
}: InternalHeroProps) {
  const uid = useId().replace(/:/g, "");

  return (
    <section
      className={cn(
        "relative w-full overflow-hidden border-b border-border bg-background",
        className
      )}
    >
      <DuotoneAtmosphere
        accent={accent}
        secondary={secondary}
        opacity={glowOpacity * 0.45}
        secondaryOpacity={isLight ? glowOpacity * 0.22 : glowOpacity * 0.35}
        primaryAt="16% 35%"
        secondaryAt="88% 70%"
      />

      <div className="relative z-10">
        <SprocketTrack position="top" patternId={`sprocket-top-${uid}`} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-7 sm:py-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-end">
            <div className="lg:col-span-8">
              <h1 className="font-serif text-[clamp(2.85rem,6.2vw,4.75rem)] font-bold tracking-[-0.025em] leading-[1.02] text-foreground text-balance">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-3.5 max-w-[56ch] font-sans text-sm sm:text-base leading-relaxed text-foreground/75">
                  {subtitle}
                </p>
              )}

              {metrics.length > 0 && (
                <div className="mt-5 pt-3.5 border-t border-border grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-4 sm:gap-x-0 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums">
                  {metrics.map((metric, idx) => (
                    <div
                      key={`${metric.label}-${idx}`}
                      className="inline-flex items-baseline gap-1.5 sm:pr-4 sm:mr-4 sm:border-r sm:border-border sm:last:border-r-0 sm:last:pr-0 sm:last:mr-0"
                    >
                      <span className="font-semibold text-foreground">{metric.value}</span>
                      <span className="text-muted-foreground">{metric.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Darkroom Grayscale Densitometer Step Wedge & Registration Marks */}
            <div
              aria-hidden="true"
              className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-2.5 select-none"
            >
              <div className="w-full max-w-[280px] rounded-sm border border-border bg-card p-1.5">
                <div className="grid grid-cols-7 gap-0.5 h-5">
                  {STEP_WEDGE_TONES.map((tone) => (
                    <span
                      key={tone}
                      className="block w-full h-full rounded-[1px] ring-1 ring-inset ring-foreground/15"
                      style={{ backgroundColor: tone }}
                    />
                  ))}
                </div>
              </div>

              <div className="w-full max-w-[280px] flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                <span>D-MIN</span>
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block size-2.5 rounded-full border border-border"
                    style={{ backgroundColor: accent }}
                  />
                  <span
                    className="inline-block size-2.5 rounded-full border border-border"
                    style={{ backgroundColor: secondary }}
                  />
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="0.9" />
                    <line x1="7" y1="0.5" x2="7" y2="13.5" stroke="currentColor" strokeWidth="0.8" />
                    <line x1="0.5" y1="7" x2="13.5" y2="7" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                </div>
                <span>D-MAX</span>
              </div>
            </div>
          </div>
        </div>

        <SprocketTrack position="bottom" patternId={`sprocket-bot-${uid}`} />

        {bottomSlot ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-1">{bottomSlot}</div>
        ) : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Enlarger Broadsheet & Easel Ruler                                       */
/* -------------------------------------------------------------------------- */
const EASEL_TICKS = Array.from({ length: 61 }, (_, idx) => ({
  idx,
  x: idx * 20,
  isMajor: idx % 10 === 0,
  isMid: idx % 5 === 0,
}));

function EnlargerRuledHero({
  title,
  subtitle,
  metrics,
  bottomSlot,
  accent,
  secondary,
  glowOpacity,
  isLight,
  className,
}: InternalHeroProps) {
  const metricColsClass =
    metrics.length <= 1
      ? "grid-cols-1"
      : metrics.length === 2
      ? "grid-cols-2"
      : metrics.length === 3
      ? "grid-cols-3"
      : "grid-cols-2 sm:grid-cols-4";

  return (
    <section
      className={cn(
        "relative w-full overflow-hidden border-b border-border bg-background",
        className
      )}
    >
      <DuotoneAtmosphere
        accent={accent}
        secondary={secondary}
        opacity={glowOpacity * 0.42}
        secondaryOpacity={isLight ? glowOpacity * 0.2 : glowOpacity * 0.32}
        primaryAt="84% 12%"
        secondaryAt="14% 80%"
      />

      {/* Top-right geometric harmonic arcs */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 260"
        className="pointer-events-none absolute right-0 top-0 h-full w-auto max-w-[46%] text-foreground opacity-[0.1]"
        fill="none"
      >
        <circle cx="420" cy="0" r="240" stroke="currentColor" strokeWidth="0.85" />
        <circle cx="420" cy="0" r="150" stroke="currentColor" strokeWidth="0.85" strokeDasharray="3 4" />
        <line x1="180" y1="0" x2="420" y2="240" stroke="currentColor" strokeWidth="0.75" />
      </svg>

      <div
        className={cn(
          "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-5 sm:pt-7",
          bottomSlot ? "pb-0" : "pb-8 sm:pb-10"
        )}
      >
        {/* Easel Millimeter Margin Ruler */}
        <div
          aria-hidden="true"
          className="flex items-center gap-3 pb-5 sm:pb-6 select-none text-foreground/30"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="shrink-0">
            <line x1="5" y1="0" x2="5" y2="10" stroke="currentColor" strokeWidth="1" />
            <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1" />
          </svg>
          <svg
            viewBox="0 0 1200 16"
            preserveAspectRatio="none"
            className="w-full h-3.5 text-foreground/25"
            fill="none"
          >
            <line x1="0" y1="15.5" x2="1200" y2="15.5" stroke="currentColor" strokeWidth="0.8" />
            {EASEL_TICKS.map((t) => (
              <line
                key={t.idx}
                x1={t.x}
                y1={t.isMajor ? 2 : t.isMid ? 6 : 10}
                x2={t.x}
                y2={15.5}
                stroke={t.isMajor ? accent : "currentColor"}
                strokeOpacity={t.isMajor ? 0.65 : 0.7}
                strokeWidth={t.isMajor ? 1.1 : 0.75}
              />
            ))}
          </svg>
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="shrink-0">
            <line x1="5" y1="0" x2="5" y2="10" stroke="currentColor" strokeWidth="1" />
            <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>

        {/* Asymmetric Broadsheet Baseline Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-7">
          <div className="lg:col-span-7">
            <h1 className="font-serif text-[clamp(3.1rem,7.2vw,5.35rem)] font-bold tracking-[-0.032em] leading-[0.94] text-foreground text-balance">
              {title}
            </h1>
          </div>

          {subtitle && (
            <div className="lg:col-span-5 lg:pb-1">
              <div
                aria-hidden="true"
                className="w-10 h-px mb-3.5"
                style={{ backgroundColor: accent }}
              />
              <p className="font-sans text-sm sm:text-base leading-relaxed text-foreground/75 max-w-[44ch]">
                {subtitle}
              </p>
            </div>
          )}
        </div>

        {/* Hairline Broadsheet Colophon Metrics */}
        {metrics.length > 0 && (
          <div className={cn("border-t border-border grid", metricColsClass)}>
            {metrics.map((metric, idx) => (
              <div
                key={`${metric.label}-${idx}`}
                className="py-3.5 sm:py-4 pr-4 sm:px-5 first:pl-0 border-r border-border last:border-r-0"
              >
                <div className="font-serif text-xl sm:text-2xl font-bold tabular-nums leading-none text-foreground">
                  {metric.value}
                </div>
                <div className="mt-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {bottomSlot ? <div className="border-t border-border">{bottomSlot}</div> : null}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Lens Barrel Vernier Scale                                               */
/* -------------------------------------------------------------------------- */
const DISTANCE_MARKS = [
  { x: 110, label: "0.7m" },
  { x: 230, label: "1m" },
  { x: 350, label: "1.5m" },
  { x: 470, label: "2m" },
  { x: 600, label: "3m" },
  { x: 730, label: "5m" },
  { x: 860, label: "10m" },
  { x: 1020, label: "INF" },
];

const DOF_MARKS = [
  { x: 360, label: "22" },
  { x: 410, label: "16" },
  { x: 460, label: "11" },
  { x: 510, label: "8" },
  { x: 555, label: "5.6" },
  { x: 645, label: "5.6" },
  { x: 690, label: "8" },
  { x: 740, label: "11" },
  { x: 790, label: "16" },
  { x: 840, label: "22" },
];

const VERNIER_SUBTICKS = Array.from({ length: 49 }, (_, idx) => 80 + idx * 21);

function LensVernierHero({
  title,
  subtitle,
  metrics,
  bottomSlot,
  accent,
  secondary,
  glowOpacity,
  isLight,
  className,
}: InternalHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const pointerX = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 24 });
  const ringShift = useTransform(smoothX, [0, 1], [-22, 22]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    pointerX.set((e.clientX - rect.left) / rect.width);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className={cn(
        "relative w-full overflow-hidden border-b border-border bg-background",
        className
      )}
    >
      <DuotoneAtmosphere
        accent={accent}
        secondary={secondary}
        opacity={glowOpacity * 0.58}
        secondaryOpacity={isLight ? glowOpacity * 0.25 : glowOpacity * 0.42}
        primaryAt="20% 24%"
        secondaryAt="84% 72%"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-9 sm:pt-11 pb-6 sm:pb-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className={metrics.length > 0 ? "lg:col-span-7" : "lg:col-span-10"}>
            <h1 className="font-serif text-[clamp(2.85rem,6.4vw,4.85rem)] font-bold tracking-[-0.026em] leading-[1.0] text-foreground text-balance">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3.5 max-w-[54ch] font-sans text-sm sm:text-base leading-relaxed text-foreground/75">
                {subtitle}
              </p>
            )}
          </div>

          {metrics.length > 0 && (
            <div className="lg:col-span-5 grid grid-cols-2 gap-x-6 gap-y-3">
              {metrics.map((metric, idx) => (
                <div
                  key={`${metric.label}-${idx}`}
                  className="border-t border-border pt-2 flex items-baseline justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.13em] tabular-nums"
                >
                  <span className="text-muted-foreground truncate">{metric.label}</span>
                  <span className="font-semibold text-foreground shrink-0">{metric.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Engraved Lens Distance & Hyperfocal Vernier Band */}
      <div
        aria-hidden="true"
        className="relative z-10 w-full border-y border-border bg-card/45 overflow-hidden select-none"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
          <svg
            viewBox="0 0 1200 56"
            className="w-full h-12 sm:h-14 text-foreground"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Moving focus distance ring */}
            <motion.g style={{ x: prefersReducedMotion ? 0 : ringShift }}>
              {VERNIER_SUBTICKS.map((x) => (
                <line
                  key={x}
                  x1={x}
                  y1="21"
                  x2={x}
                  y2="27"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="0.8"
                />
              ))}

              {DISTANCE_MARKS.map((mark) => (
                <g key={mark.label}>
                  <line
                    x1={mark.x}
                    y1="16"
                    x2={mark.x}
                    y2="27"
                    stroke="currentColor"
                    strokeOpacity="0.6"
                    strokeWidth="1.1"
                  />
                  <text
                    x={mark.x}
                    y="12"
                    textAnchor="middle"
                    fill="currentColor"
                    fillOpacity="0.72"
                    fontSize="8.5"
                    fontFamily="var(--font-geist-mono), ui-monospace, monospace"
                    letterSpacing="1.2"
                  >
                    {mark.label}
                  </text>
                </g>
              ))}
            </motion.g>

            {/* Center datum line & accent index diamond */}
            <line
              x1="0"
              y1="28"
              x2="1200"
              y2="28"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="0.9"
            />
            <polygon points="600,22 595.5,28 604.5,28" fill={accent} />
            <line x1="600" y1="28" x2="600" y2="52" stroke={accent} strokeWidth="1.25" />

            {/* Fixed hyperfocal DoF f-stop brackets */}
            {DOF_MARKS.map((mark) => (
              <g key={`${mark.x}-${mark.label}`}>
                <line
                  x1={mark.x}
                  y1="29"
                  x2={mark.x}
                  y2="37"
                  stroke="currentColor"
                  strokeOpacity="0.4"
                  strokeWidth="0.9"
                />
                <text
                  x={mark.x}
                  y="49"
                  textAnchor="middle"
                  fill="currentColor"
                  fillOpacity="0.52"
                  fontSize="8"
                  fontFamily="var(--font-geist-mono), ui-monospace, monospace"
                  letterSpacing="0.8"
                >
                  {mark.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {bottomSlot ? (
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
          {bottomSlot}
        </div>
      ) : null}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Public PageHero Dispatcher                                                 */
/* -------------------------------------------------------------------------- */
export function PageHero({
  title,
  subtitle,
  metrics = [],
  variant = "aperture-dial",
  bottomSlot,
  accent = "#6184D8",
  secondary = "#E2856E",
  glowOpacity,
  isLight = false,
  className,
}: PageHeroProps) {
  const resolvedGlow = glowOpacity ?? (isLight ? 0.16 : 0.24);

  const sharedProps: InternalHeroProps = {
    title,
    subtitle,
    metrics,
    bottomSlot,
    accent,
    secondary,
    glowOpacity: resolvedGlow,
    isLight,
    className,
  };

  switch (variant) {
    case "ground-glass":
      return <GroundGlassHero {...sharedProps} />;
    case "film-rebate":
      return <FilmRebateHero {...sharedProps} />;
    case "enlarger-ruled":
      return <EnlargerRuledHero {...sharedProps} />;
    case "lens-vernier":
      return <LensVernierHero {...sharedProps} />;
    case "aperture-dial":
    default:
      return <ApertureDialHero {...sharedProps} />;
  }
}

/* -------------------------------------------------------------------------- */
/* Floating Hero Variant Switcher (for testing / destinations preview)        */
/* -------------------------------------------------------------------------- */
export function PageHeroVariantSwitcher({
  value,
  onChange,
}: {
  value: PageHeroVariant;
  onChange: (variant: PageHeroVariant) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);

  const currentIdx = Math.max(
    0,
    PAGE_HERO_VARIANTS.findIndex((item) => item.id === value)
  );
  const current = PAGE_HERO_VARIANTS[currentIdx] ?? PAGE_HERO_VARIANTS[0];

  const handleStep = (delta: number) => {
    const nextIdx =
      (currentIdx + delta + PAGE_HERO_VARIANTS.length) % PAGE_HERO_VARIANTS.length;
    onChange(PAGE_HERO_VARIANTS[nextIdx].id);
  };

  if (collapsed) {
    return (
      <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-40">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Show hero variant switcher"
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-full bg-background/85 backdrop-blur-lg border border-foreground/15 shadow-xl font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Eye className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="tabular-nums">
            Hero {currentIdx + 1}/{PAGE_HERO_VARIANTS.length}
          </span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Hero layout switcher"
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)]"
    >
      <div className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-background/85 backdrop-blur-lg border border-foreground/15 shadow-xl px-1.5 sm:px-2 py-1.5">
        <span className="hidden md:inline-block pl-2.5 pr-2 border-r border-border font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground shrink-0">
          Hero
        </span>

        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Previous hero option"
          className="min-h-[36px] min-w-[36px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Desktop 5-option pills */}
        <div
          role="group"
          aria-label="Hero style options"
          className="hidden md:flex items-center gap-1"
        >
          {PAGE_HERO_VARIANTS.map((item, idx) => {
            const isActive = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                title={item.label}
                onClick={() => onChange(item.id)}
                className={cn(
                  "px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.12em] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isActive
                    ? "bg-foreground text-background font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                )}
              >
                <span className="opacity-60 mr-1.5 tabular-nums">{idx + 1}</span>
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Compact mobile readout */}
        <button
          type="button"
          onClick={() => handleStep(1)}
          className="md:hidden min-h-[36px] px-2.5 inline-flex items-center gap-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.12em] text-foreground whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="text-muted-foreground tabular-nums">
            {currentIdx + 1}/{PAGE_HERO_VARIANTS.length}
          </span>
          <span className="font-medium">{current.shortLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Next hero option"
          className="min-h-[36px] min-w-[36px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 shrink-0"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span aria-hidden="true" className="h-4 w-px bg-border mx-0.5 shrink-0" />

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Hide hero variant switcher"
          title="Minimize switcher"
          className="min-h-[36px] min-w-[36px] sm:min-h-[32px] sm:min-w-[32px] inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 shrink-0"
        >
          <EyeOff className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
