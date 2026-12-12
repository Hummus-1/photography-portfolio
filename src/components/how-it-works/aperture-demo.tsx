"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/theme-provider";

interface FStopConfig {
  id: "f/1.4" | "f/2.8" | "f/5.6" | "f/11" | "f/22";
  label: string;
  openingPct: number;
  irisRadius: number;
  ringRotate: number;
  chamberBg: string;
  chamberInk: string;
  chamberMuted: string;
  targetTheme: "light" | "dark";
  headline: string;
  description: string;
}

const F_STOPS: FStopConfig[] = [
  {
    id: "f/1.4",
    label: "F/1.4",
    openingPct: 100,
    irisRadius: 48,
    ringRotate: 0,
    chamberBg: "#faf8f5",
    chamberInk: "#151618",
    chamberMuted: "#5c606a",
    targetTheme: "light",
    headline: "F/1.4 Wide Open — Archival Matte",
    description:
      "Maximum aperture illumination mapped to warm Archival Matte (#faf8f5). Eight diaphragm leaves retract cleanly to the barrel rim for daylight gallery reading.",
  },
  {
    id: "f/2.8",
    label: "F/2.8",
    openingPct: 72,
    irisRadius: 37,
    ringRotate: 12,
    chamberBg: "#dcd6cb",
    chamberInk: "#151618",
    chamberMuted: "#4a4e57",
    targetTheme: "light",
    headline: "F/2.8 Stepped Down — Toned Paper",
    description:
      "One full stop narrower, gently softening bright paper glare while preserving open midtone separation across editorial prose and EXIF tables.",
  },
  {
    id: "f/5.6",
    label: "F/5.6",
    openingPct: 48,
    irisRadius: 27,
    ringRotate: 24,
    chamberBg: "#6c7078",
    chamberInk: "#faf8f5",
    chamberMuted: "#e5dfd5",
    targetTheme: "light",
    headline: "F/5.6 Mid-Stop — Neutral Equilibrium",
    description:
      "Optical midpoint between daylight matte and darkroom obsidian, balancing highlight luminance with dense shadow structure.",
  },
  {
    id: "f/11",
    label: "F/11",
    openingPct: 26,
    irisRadius: 17,
    ringRotate: 36,
    chamberBg: "#23262b",
    chamberInk: "#f0ede6",
    chamberMuted: "#8b909a",
    targetTheme: "dark",
    headline: "F/11 Deep Stop — Low-Glare Tray",
    description:
      "Narrowed iris reducing ambient spill so bright photograph highlights and dynamic series accents separate crisply from the frame.",
  },
  {
    id: "f/22",
    label: "F/22",
    openingPct: 12,
    irisRadius: 10,
    ringRotate: 48,
    chamberBg: "#0c0d0e",
    chamberInk: "#f0ede6",
    chamberMuted: "#8b909a",
    targetTheme: "dark",
    headline: "F/22 Stopped Down — Obsidian Darkroom",
    description:
      "Minimum stray light mapped to Obsidian Darkroom (#0c0d0e). Leaves close into a tight octagonal stop for focused low-light exhibition viewing.",
  },
];

const BLADE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const BARREL_TICKS = Array.from({ length: 24 }, (_, idx) => idx * 15);
const emptySubscribe = () => () => {};

export function ApertureDemo() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [userStopId, setUserStopId] = useState<FStopConfig["id"] | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const rawClipId = useId();
  const barrelClipId = `aperture-barrel-${rawClipId.replace(/:/g, "")}`;

  const liveTheme = mounted ? theme : "dark";
  const selectedStopId = userStopId ?? (liveTheme === "light" ? "f/1.4" : "f/22");
  const activeStop = F_STOPS.find((s) => s.id === selectedStopId) ?? F_STOPS[4];
  const applyTargetTheme = activeStop.targetTheme;
  const isAlreadyActivePolarity = liveTheme === applyTargetTheme;

  const handleApplyToSite = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = isAlreadyActivePolarity
      ? liveTheme === "dark"
        ? "light"
        : "dark"
      : applyTargetTheme;

    if (
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const isCurrentlyLight = liveTheme === "light";

      const transition = (document as unknown as {
        startViewTransition: (cb: () => void) => { ready: Promise<void> };
      }).startViewTransition(() => {
        if (nextTheme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
        setTheme(nextTheme);
        setUserStopId(null);
      });

      transition.ready.then(() => {
        const clipPath = [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ];
        document.documentElement.animate(
          {
            clipPath: isCurrentlyLight ? clipPath.slice().reverse() : clipPath,
          },
          {
            duration: 400,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: isCurrentlyLight
              ? "::view-transition-old(root)"
              : "::view-transition-new(root)",
          }
        );
      });
    } else {
      setTheme(nextTheme);
      setUserStopId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Left Optical Chamber */}
      <div
        className="lg:col-span-5 rounded-2xl border border-border p-6 sm:p-8 flex flex-col items-center gap-6 transition-colors duration-300"
        style={{
          backgroundColor: activeStop.chamberBg,
          color: activeStop.chamberInk,
        }}
      >
        {/* 8-Blade Precision Diaphragm SVG */}
        <div className="relative w-52 h-52 sm:w-60 sm:h-60 flex items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full"
            role="img"
            aria-label={`Camera aperture diaphragm set to ${activeStop.label}`}
          >
            <defs>
              <clipPath id={barrelClipId}>
                <circle cx="100" cy="100" r="64" />
              </clipPath>
            </defs>

            {/* Outer Lens Barrel & Calibration Ticks */}
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="1.25"
            />
            <circle
              cx="100"
              cy="100"
              r="72"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="1"
            />

            {BARREL_TICKS.map((deg) => (
              <line
                key={deg}
                x1="100"
                y1="12"
                x2="100"
                y2={deg % 45 === 0 ? "20" : "16"}
                stroke="currentColor"
                strokeOpacity={deg % 45 === 0 ? "0.45" : "0.2"}
                strokeWidth={deg % 45 === 0 ? "1.4" : "1"}
                transform={`rotate(${deg} 100 100)`}
              />
            ))}

            {/* 8 Overlapping Iris Leaves */}
            <g clipPath={`url(#${barrelClipId})`}>
              <motion.g
                animate={{ rotate: activeStop.ringRotate }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 160, damping: 22 }
                }
                style={{ transformOrigin: "100px 100px" }}
              >
                {BLADE_ANGLES.map((angle) => (
                  <g key={angle} transform={`translate(100 100) rotate(${angle})`}>
                    <motion.path
                      d="M 0 -42 L 85 -18 L 85 85 L 0 85 Z"
                      fill="currentColor"
                      fillOpacity={0.14}
                      stroke="currentColor"
                      strokeOpacity={0.55}
                      strokeWidth="1"
                      animate={{ x: activeStop.irisRadius }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 180, damping: 22 }
                      }
                    />
                  </g>
                ))}
              </motion.g>
            </g>

            {/* Inner Lens Mount Ring */}
            <circle
              cx="100"
              cy="100"
              r="64"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.38"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Interactive F-Stop Dial Strip */}
        <div className="w-full space-y-3">
          <div
            className="flex items-center justify-between gap-1 p-1 rounded-full border"
            style={{ borderColor: "currentColor", borderWidth: "1px", opacity: 0.9 }}
            role="group"
            aria-label="F-stop aperture selector"
          >
            {F_STOPS.map((stop) => {
              const isSelected = stop.id === activeStop.id;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => setUserStopId(stop.id)}
                  aria-pressed={isSelected}
                  className="flex-1 py-1.5 px-2 rounded-full font-mono text-[11px] tabular-nums transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  style={
                    isSelected
                      ? {
                          backgroundColor: activeStop.chamberInk,
                          color: activeStop.chamberBg,
                          fontWeight: 600,
                        }
                      : {
                          backgroundColor: "transparent",
                          color: activeStop.chamberInk,
                          opacity: 0.72,
                        }
                  }
                >
                  {stop.label}
                </button>
              );
            })}
          </div>

          <div
            className="flex items-center justify-between font-mono text-[11px] tabular-nums px-1"
            style={{ color: activeStop.chamberMuted }}
          >
            <span>Iris Opening: {activeStop.openingPct}%</span>
            <span>Surface: {activeStop.chamberBg}</span>
          </div>
        </div>
      </div>

      {/* Right Editorial Explanation */}
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-3">
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
            {activeStop.headline}
          </h3>
          <p className="text-sm sm:text-base text-foreground/80 font-sans leading-relaxed max-w-[65ch]">
            {activeStop.description} Viewing a photograph on sunlit paper demands a different surround than inspecting highlights in a darkened room—so the header <code className="font-mono text-xs text-primary">ApertureToggle</code> trades a generic sun/moon switch for an 8-blade iris ring and a 400ms radial <code className="font-mono text-xs text-primary">document.startViewTransition</code> ripple anchored to the lens center.
          </p>
        </div>

        {/* Hairline Polarity Reference Rows */}
        <div className="border-y border-border divide-y divide-border font-mono text-xs">
          <button
            type="button"
            onClick={() => setUserStopId("f/1.4")}
            className={`w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
              activeStop.id === "f/1.4" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className="size-3.5 rounded-full border border-foreground/25 shrink-0"
                style={{ backgroundColor: "#faf8f5" }}
              />
              <span className="font-semibold text-foreground">F/1.4 · Archival Matte</span>
            </div>
            <span className="tabular-nums">#faf8f5 · Light Mode</span>
          </button>

          <button
            type="button"
            onClick={() => setUserStopId("f/22")}
            className={`w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
              activeStop.id === "f/22" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className="size-3.5 rounded-full border border-foreground/25 shrink-0"
                style={{ backgroundColor: "#0c0d0e" }}
              />
              <span className="font-semibold text-foreground">F/22 · Obsidian Darkroom</span>
            </div>
            <span className="tabular-nums">#0c0d0e · Dark Mode</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleApplyToSite}
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-foreground text-background text-xs font-mono uppercase tracking-widest font-semibold hover:opacity-90 active:translate-y-px transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {isAlreadyActivePolarity
              ? `Switch Site to ${liveTheme === "dark" ? "F/1.4 Light" : "F/22 Dark"}`
              : `Apply ${applyTargetTheme === "light" ? "F/1.4 Light" : "F/22 Dark"} to Site`}
          </button>
          <span className="font-mono text-xs text-muted-foreground">
            Active site theme: {liveTheme === "light" ? "F/1.4 Light" : "F/22 Dark"}
          </span>
        </div>
      </div>
    </div>
  );
}
