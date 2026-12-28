"use client";

import React, { useId, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { DuotoneAtmosphere, useArchivalTheme } from "@/components/darkroom";

export interface PageHeroMetric {
  value: string | number;
  label: string;
}

export interface PageHeroProps {
  title: string;
  /** Optional italic contrasting suffix rendered after `title` inside the same `<h1>` (e.g. title="Spatial", italicSuffix="Index") */
  italicSuffix?: string;
  subtitle?: string;
  metrics?: PageHeroMetric[];
  bottomSlot?: React.ReactNode;
  /** Optional right-side visual slot; defaults to the analytical 8-blade Aperture Dial SVG. Pass `false` to omit. */
  graphic?: React.ReactNode | false;
  accent?: string;
  secondary?: string;
  glowOpacity?: number;
  isLight?: boolean;
  className?: string;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

interface IrisBlade {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  pinX: number;
  pinY: number;
  leafPoints: string;
}

interface IrisGeometry {
  blades: IrisBlade[];
  polygonPoints: string;
}

function computeIrisBlades(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  bladeCount = 8
): IrisGeometry {
  const step = (2 * Math.PI) / bladeCount;
  const apothem = innerR * Math.cos(Math.PI / bladeCount);
  const halfEdge = innerR * Math.sin(Math.PI / bladeCount);
  const t = halfEdge + Math.sqrt(Math.max(0, outerR * outerR - apothem * apothem));

  const vertices: { x: number; y: number }[] = [];
  for (let i = 0; i < bladeCount; i++) {
    const theta = i * step - Math.PI / 2;
    vertices.push({
      x: cx + innerR * Math.cos(theta),
      y: cy + innerR * Math.sin(theta),
    });
  }

  const rawBlades = vertices.map((p1, i) => {
    const p2 = vertices[(i + 1) % bladeCount];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const edgeLen = Math.hypot(dx, dy) || 1;
    const ux = dx / edgeLen;
    const uy = dy / edgeLen;

    const qx = p1.x + ux * t;
    const qy = p1.y + uy * t;

    const pinDist = t * 0.92;
    const pinX = p1.x + ux * pinDist;
    const pinY = p1.y + uy * pinDist;

    return { p1, qx, qy, pinX, pinY };
  });

  const blades: IrisBlade[] = rawBlades.map((b, i) => {
    const prev = rawBlades[(i - 1 + bladeCount) % bladeCount];
    return {
      id: i,
      x1: round2(b.p1.x),
      y1: round2(b.p1.y),
      x2: round2(b.qx),
      y2: round2(b.qy),
      pinX: round2(b.pinX),
      pinY: round2(b.pinY),
      leafPoints: `${round2(b.p1.x)},${round2(b.p1.y)} ${round2(b.qx)},${round2(b.qy)} ${round2(
        prev.qx
      )},${round2(prev.qy)}`,
    };
  });

  const polygonPoints = vertices
    .map((v) => `${round2(v.x)},${round2(v.y)}`)
    .join(" ");

  return { blades, polygonPoints };
}

function buildDialTicks(cx: number, cy: number, rOuter: number, count = 72) {
  return Array.from({ length: count }, (_, idx) => {
    const deg = idx * (360 / count);
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 15 === 0;
    const rInner = isMajor ? rOuter - 11 : isMid ? rOuter - 7 : rOuter - 4;
    return {
      deg,
      isMajor,
      x1: round2(cx + rOuter * Math.cos(rad)),
      y1: round2(cy + rOuter * Math.sin(rad)),
      x2: round2(cx + rInner * Math.cos(rad)),
      y2: round2(cy + rInner * Math.sin(rad)),
    };
  });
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

const CLASSIC_TICKS = buildDialTicks(180, 140, 122);
const CLASSIC_IRIS = computeIrisBlades(180, 140, 96, 42);

export function PageHero({
  title,
  italicSuffix,
  subtitle,
  metrics = [],
  bottomSlot,
  graphic,
  accent = "#6184D8",
  secondary = "#E2856E",
  glowOpacity,
  isLight,
  className,
}: PageHeroProps) {
  const headingId = useId();
  const { isLight: themeIsLight } = useArchivalTheme();
  const resolvedIsLight = isLight ?? themeIsLight;
  const rawGlow = glowOpacity ?? (resolvedIsLight ? 0.16 : 0.24);
  const resolvedGlow = Math.max(0, Math.min(0.35, rawGlow));

  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeFStop, setActiveFStop] = useState<string>("5.6");

  const pointerX = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24 });
  const dialRotate = useTransform(smoothX, [0, 1], [-32, 32]);
  const innerRotate = useTransform(smoothX, [0, 1], [18, -18]);
  const irisScale = useTransform(smoothX, [0, 0.5, 1], [0.97, 1, 1.03]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || graphic !== undefined || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointerX.set(nx);
    const nextStop = nx < 0.27 ? "8" : nx > 0.73 ? "4" : "5.6";
    setActiveFStop((prev) => (prev === nextStop ? prev : nextStop));
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion) return;
    pointerX.set(0.5);
    setActiveFStop("5.6");
  };

  const showDefaultDial = graphic === undefined;
  const showRightColumn = graphic !== false;

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative w-full overflow-hidden border-b border-border bg-background",
        className
      )}
    >
      <DuotoneAtmosphere
        accent={accent}
        secondary={secondary}
        opacity={resolvedGlow * 0.65}
        secondaryOpacity={resolvedIsLight ? resolvedGlow * 0.3 : resolvedGlow * 0.45}
        primaryAt={showRightColumn ? "78% 44%" : "28% 36%"}
        secondaryAt="14% 20%"
      />

      {/* Subtle masked aperture watermark on compact viewports */}
      {showDefaultDial && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-8 w-[220px] h-[220px] lg:hidden opacity-[0.08] text-foreground [mask-image:radial-gradient(circle_at_72%_48%,black_25%,transparent_72%)]"
        >
          <svg width="220" height="220" viewBox="0 0 360 280" fill="none">
            <circle cx="180" cy="140" r="122" stroke="currentColor" strokeWidth="1" />
            <circle cx="180" cy="140" r="96" stroke="currentColor" strokeWidth="0.75" />
            {CLASSIC_IRIS.blades.map((b) => (
              <line
                key={b.id}
                x1={b.x1}
                y1={b.y1}
                x2={b.x2}
                y2={b.y2}
                stroke="currentColor"
                strokeWidth="0.9"
              />
            ))}
            <polygon points={CLASSIC_IRIS.polygonPoints} stroke={accent} strokeWidth="1.25" />
          </svg>
        </div>
      )}

      <div
        className={cn(
          "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-9 sm:pt-12",
          bottomSlot ? "pb-0" : "pb-9 sm:pb-12"
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className={showRightColumn ? "lg:col-span-7" : "lg:col-span-9"}>
            <h1
              id={headingId}
              className="font-serif text-[clamp(2.25rem,6vw,4.5rem)] font-bold tracking-[-0.025em] leading-[1.04] text-foreground text-balance"
            >
              {title}
              {italicSuffix ? (
                <>
                  {" "}
                  <span className="italic font-normal text-foreground/75">{italicSuffix}</span>
                </>
              ) : null}
            </h1>

            {subtitle && (
              <p className="mt-4 max-w-[56ch] font-sans text-sm sm:text-base leading-relaxed text-foreground/75">
                {subtitle}
              </p>
            )}

            {metrics.length > 0 && (
              <dl
                className={cn(
                  "mt-5 items-baseline gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.14em] tabular-nums",
                  metrics.length === 4
                    ? "grid grid-cols-2 sm:flex sm:flex-wrap"
                    : "flex flex-wrap"
                )}
              >
                {metrics.map((metric, idx) => (
                  <div
                    key={`${metric.label}-${idx}`}
                    className="inline-flex justify-self-start flex-row-reverse items-baseline gap-1.5 min-w-0"
                  >
                    <dt className="text-muted-foreground">{metric.label}</dt>
                    <dd className="font-semibold text-foreground">{metric.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {showRightColumn && (
            <div
              aria-hidden={showDefaultDial ? "true" : undefined}
              className={
                showDefaultDial
                  ? "hidden lg:flex lg:col-span-5 items-center justify-end"
                  : "flex lg:col-span-5 items-center lg:justify-end"
              }
            >
              {showDefaultDial ? (
                <svg
                  viewBox="0 0 360 280"
                  className="w-full max-w-[330px] h-auto text-foreground select-none"
                  fill="none"
                >
                  <circle
                    cx="180"
                    cy="140"
                    r="130"
                    className="stroke-foreground/18 dark:stroke-foreground/14"
                    strokeWidth="1"
                  />
                  <circle
                    cx="180"
                    cy="140"
                    r="122"
                    className="stroke-foreground/25 dark:stroke-foreground/24"
                    strokeWidth="1"
                  />
                  <circle
                    cx="180"
                    cy="140"
                    r="96"
                    className="stroke-foreground/25 dark:stroke-foreground/24"
                    strokeWidth="1"
                  />
                  <circle
                    cx="180"
                    cy="140"
                    r="72"
                    className="stroke-foreground/18 dark:stroke-foreground/12"
                    strokeWidth="0.85"
                    strokeDasharray="3 4"
                  />

                  {/* Fixed 12 o'clock datum triangle */}
                  <polygon points="180,6 176,13 184,13" fill={accent} />

                  {/* Rotating outer f-stop ring */}
                  <motion.g
                    style={{
                      rotate: prefersReducedMotion ? 0 : dialRotate,
                      transformOrigin: "180px 140px",
                    }}
                  >
                    {CLASSIC_TICKS.map((t) => (
                      <line
                        key={t.deg}
                        x1={t.x1}
                        y1={t.y1}
                        x2={t.x2}
                        y2={t.y2}
                        className={
                          t.isMajor
                            ? "stroke-foreground/65 dark:stroke-foreground/58"
                            : "stroke-foreground/30 dark:stroke-foreground/22"
                        }
                        strokeWidth={t.isMajor ? 1.2 : 0.75}
                      />
                    ))}

                    {F_STOP_MARKS.map((mark) => {
                      const rad = ((mark.angle - 90) * Math.PI) / 180;
                      const x = round2(180 + 106 * Math.cos(rad));
                      const y = round2(140 + 106 * Math.sin(rad));
                      const isActiveStop = mark.label === activeFStop;
                      return (
                        <text
                          key={mark.label}
                          x={x}
                          y={y + 3}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontFamily="var(--font-geist-mono), ui-monospace, monospace"
                          className={cn(
                            "transition-colors duration-200 motion-reduce:transition-none",
                            isActiveStop
                              ? "fill-foreground font-semibold"
                              : "fill-foreground/75 dark:fill-foreground/60 font-normal"
                          )}
                        >
                          {mark.label}
                        </text>
                      );
                    })}
                  </motion.g>

                  {/* Analytical 8-blade tangent iris */}
                  <motion.g
                    style={{
                      rotate: prefersReducedMotion ? 0 : innerRotate,
                      scale: prefersReducedMotion ? 1 : irisScale,
                      transformOrigin: "180px 140px",
                    }}
                  >
                    {CLASSIC_IRIS.blades.map((blade) => (
                      <g key={blade.id}>
                        <polygon
                          points={blade.leafPoints}
                          className="fill-foreground/[0.035] dark:fill-foreground/[0.028]"
                        />
                        <line
                          x1={blade.x1}
                          y1={blade.y1}
                          x2={blade.x2}
                          y2={blade.y2}
                          className="stroke-foreground/42 dark:stroke-foreground/36"
                          strokeWidth="1.05"
                        />
                        <circle
                          cx={blade.pinX}
                          cy={blade.pinY}
                          r="1.5"
                          className="fill-foreground/42 dark:fill-foreground/36"
                        />
                      </g>
                    ))}
                    <polygon
                      points={CLASSIC_IRIS.polygonPoints}
                      stroke={accent}
                      strokeOpacity="0.82"
                      strokeWidth="1.35"
                      fill={accent}
                      fillOpacity="0.045"
                    />
                    <circle
                      cx="180"
                      cy="140"
                      r="15"
                      className="stroke-foreground/25 dark:stroke-foreground/20"
                      strokeWidth="0.85"
                    />
                    <line
                      x1="173"
                      y1="140"
                      x2="187"
                      y2="140"
                      stroke={accent}
                      strokeOpacity="0.72"
                      strokeWidth="1"
                    />
                    <line
                      x1="180"
                      y1="133"
                      x2="180"
                      y2="147"
                      stroke={accent}
                      strokeOpacity="0.72"
                      strokeWidth="1"
                    />
                  </motion.g>
                </svg>
              ) : (
                graphic
              )}
            </div>
          )}
        </div>

        {bottomSlot ? (
          <div className="mt-7 sm:mt-8 border-t border-border">{bottomSlot}</div>
        ) : null}
      </div>
    </section>
  );
}
