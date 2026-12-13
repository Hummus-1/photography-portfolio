"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "@/components/theme-provider";

const emptySubscribe = () => () => {};

export function useArchivalTheme() {
  const { theme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isLight = mounted && theme === "light";
  const canvasHex = isLight ? "#faf8f5" : "#0c0d0e";

  return { mounted, isLight, canvasHex };
}

export interface DuotoneAtmosphereProps {
  accent: string;
  secondary: string;
  opacity: number;
  secondaryOpacity: number;
  primaryAt?: string;
  secondaryAt?: string;
}

export function DuotoneAtmosphere({
  accent,
  secondary,
  opacity,
  secondaryOpacity,
  primaryAt = "12% 10%",
  secondaryAt = "88% 92%",
}: DuotoneAtmosphereProps) {
  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ contain: "strict" }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
        style={{
          background: `radial-gradient(circle at ${primaryAt}, ${accent} 0%, color-mix(in srgb, ${accent} 45%, transparent) 22%, color-mix(in srgb, ${accent} 12%, transparent) 42%, transparent 62%)`,
          opacity,
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
        style={{
          background: `radial-gradient(circle at ${secondaryAt}, ${secondary} 0%, color-mix(in srgb, ${secondary} 45%, transparent) 24%, color-mix(in srgb, ${secondary} 12%, transparent) 44%, transparent 64%)`,
          opacity: secondaryOpacity,
        }}
      />
    </div>
  );
}

export function ExifSpecBadge({ spec }: { spec: string }) {
  return (
    <div className="absolute top-2.5 sm:top-3 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover/img:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 motion-reduce:transition-none text-[8px] sm:text-[9px] font-mono tracking-widest text-white/90 bg-black/80 px-2 sm:px-2.5 py-0.5 rounded border border-white/20 uppercase pointer-events-none max-w-[90%] truncate whitespace-nowrap">
      {spec}
    </div>
  );
}
