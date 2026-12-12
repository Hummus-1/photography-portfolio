"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import { EXIFData } from "@/lib/types";

export interface WorkbenchSample {
  id: string;
  shortLabel: string;
  albumTitle: string;
  albumSlug: string | null;
  location: string;
  url: string;
  thumbnailUrl?: string;
  width: number;
  height: number;
  aspectRatio: number;
  colors: string[];
  description: string | null;
  score: number | null;
  tags: string[];
  exif: EXIFData;
  isLiveArchive: boolean;
}

const FALLBACK_SAMPLE: WorkbenchSample = {
  id: "fallback-teide",
  shortLabel: "Teide Caldera",
  albumTitle: "Teide Reference Frame",
  albumSlug: null,
  location: "Teide National Park, Tenerife",
  url: "/teide.jpg",
  width: 1920,
  height: 1280,
  aspectRatio: 1.5,
  colors: ["#2c1f1d", "#5c3d2e", "#8c5a43", "#c48866", "#e0b08a"],
  description:
    "Late-afternoon light raking across volcanic basalt slopes in the high Teide caldera.",
  score: 8.8,
  tags: ["volcano", "teide", "basalt", "landscape", "canary-islands"],
  exif: {
    camera: "Sony α6000",
    lens: "Sony E 18-135mm F3.5-5.6",
    focal_length: "35mm",
    aperture: "f/6.3",
    shutter: "1/500s",
    iso: 100,
    date_taken: "2024-11-20",
  },
  isLiveArchive: false,
};

type WorkbenchTab = "ai" | "palette" | "exif" | "encoding";

const TABS: { id: WorkbenchTab; label: string }[] = [
  { id: "ai", label: "Vision Metadata" },
  { id: "palette", label: "Color Quantization" },
  { id: "exif", label: "EXIF Ledger" },
  { id: "encoding", label: "Encoding & Framing" },
];

function formatExifDate(dateValue?: string): string {
  if (!dateValue) return "—";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return dateValue;
  return parsed.toISOString().slice(0, 10);
}

export function PipelineSimulator({ samples }: { samples: WorkbenchSample[] }) {
  const effectiveSamples = samples.length > 0 ? samples : [FALLBACK_SAMPLE];
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("ai");
  const shouldReduceMotion = useReducedMotion();

  const safeIndex = selectedIndex < effectiveSamples.length ? selectedIndex : 0;
  const selectedPhoto = effectiveSamples[safeIndex] ?? FALLBACK_SAMPLE;

  const copyToClipboard = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  const scorePct =
    typeof selectedPhoto.score === "number"
      ? Math.min(100, Math.max(0, selectedPhoto.score * 10))
      : null;

  const storedJsonPreview = JSON.stringify(
    {
      description: selectedPhoto.description,
      score: selectedPhoto.score,
      tags: selectedPhoto.tags,
    },
    null,
    2
  );

  const gpsFormatted =
    selectedPhoto.exif?.gps &&
    typeof selectedPhoto.exif.gps.latitude === "number" &&
    typeof selectedPhoto.exif.gps.longitude === "number"
      ? `${selectedPhoto.exif.gps.latitude.toFixed(4)}, ${selectedPhoto.exif.gps.longitude.toFixed(4)}`
      : null;

  const exifRows: [string, string][] = [
    ["Camera Body", selectedPhoto.exif?.camera || "—"],
    ["Lens Optic", selectedPhoto.exif?.lens || "—"],
    ["Focal Length", selectedPhoto.exif?.focal_length || "—"],
    ["Aperture", selectedPhoto.exif?.aperture || "—"],
    ["Shutter Speed", selectedPhoto.exif?.shutter || "—"],
    [
      "Sensitivity",
      selectedPhoto.exif?.iso ? `ISO ${selectedPhoto.exif.iso}` : "—",
    ],
    ["Capture Date", formatExifDate(selectedPhoto.exif?.date_taken)],
    ...(gpsFormatted ? ([["GPS Coordinates", gpsFormatted]] as [string, string][]) : []),
  ];

  return (
    <div className="space-y-8">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
        <p className="text-xs font-mono text-muted-foreground">
          {selectedPhoto.isLiveArchive
            ? "Live frames from Dani's Stills archive · Select a frame to inspect"
            : "Local fallback frame · Connect Supabase to inspect live archive frames"}
        </p>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Archive frames">
          {effectiveSamples.map((photo, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-pressed={isSelected}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                  isSelected
                    ? "bg-foreground text-background font-semibold"
                    : "border border-border bg-background text-foreground/75 hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {photo.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asymmetric Contact-Sheet Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Specimen Column */}
        <div className="lg:col-span-5 space-y-5">
          <ProgressiveImage
            key={selectedPhoto.id}
            src={selectedPhoto.url}
            thumbnailSrc={selectedPhoto.thumbnailUrl}
            dominantColor={selectedPhoto.colors[0]}
            alt={`${selectedPhoto.albumTitle} — ${selectedPhoto.location}`}
            aspectRatio={selectedPhoto.aspectRatio}
            hoverEffect="subtle"
            protectedImage
            sizes="(max-width: 1024px) 100vw, 500px"
            quality={75}
            containerClassName="rounded-2xl border border-border"
            className="rounded-2xl"
          >
            <div className="absolute bottom-3 left-3 z-20 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-[10px] font-mono text-white/95 uppercase tracking-widest border border-white/15 pointer-events-none">
              {selectedPhoto.location}
            </div>
          </ProgressiveImage>

          {/* Hairline 2x2 Real Telemetry Readout */}
          <dl className="grid grid-cols-2 border-y border-border font-mono text-xs tabular-nums">
            <div className="py-3 pr-4 border-b border-r border-border space-y-1">
              <dt className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Dimensions
              </dt>
              <dd className="font-medium text-foreground truncate">
                {selectedPhoto.width > 0 && selectedPhoto.height > 0
                  ? `${selectedPhoto.width} × ${selectedPhoto.height}px`
                  : "Precomputed"}
              </dd>
            </div>
            <div className="py-3 pl-4 border-b border-border space-y-1">
              <dt className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Aspect Ratio
              </dt>
              <dd className="font-medium text-primary">
                {selectedPhoto.aspectRatio.toFixed(2)} : 1
              </dd>
            </div>
            <div className="py-3 pr-4 border-r border-border space-y-1">
              <dt className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Series
              </dt>
              <dd className="font-medium text-foreground truncate">
                {selectedPhoto.albumTitle}
              </dd>
            </div>
            <div className="py-3 pl-4 space-y-1">
              <dt className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Palette
              </dt>
              <dd className="font-medium text-foreground">
                {selectedPhoto.colors.length} swatches
              </dd>
            </div>
          </dl>

          {selectedPhoto.albumSlug && (
            <div>
              <Link
                href={`/album/${selectedPhoto.albumSlug}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-primary hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              >
                <span>Open series</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Right Inspector Panel */}
        <div className="lg:col-span-7 rounded-xl border border-border bg-card overflow-hidden">
          {/* Tab Strip */}
          <div
            role="tablist"
            aria-label="Pipeline telemetry tabs"
            className="border-b border-border px-4 sm:px-6 flex gap-6 overflow-x-auto font-mono text-xs uppercase tracking-wider"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`sim-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`sim-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3.5 border-b-2 transition-colors duration-150 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                    isActive
                      ? "border-primary text-primary font-semibold"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel Body */}
          <div className="p-6 sm:p-8 min-h-[340px]">
            <AnimatePresence mode="wait">
              {activeTab === "ai" && (
                <motion.div
                  key={`ai-${selectedPhoto.id}`}
                  id="sim-panel-ai"
                  role="tabpanel"
                  aria-labelledby="sim-tab-ai"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border font-mono text-xs">
                    <span className="text-muted-foreground">
                      @cf/meta/llama-3.2-11b-vision-instruct
                    </span>
                    <span className="tabular-nums text-foreground font-medium">
                      {typeof selectedPhoto.score === "number"
                        ? `Score ${selectedPhoto.score.toFixed(1)} / 10`
                        : "Unscored"}
                    </span>
                  </div>

                  <p className="text-sm text-foreground/85 font-sans leading-relaxed max-w-[65ch]">
                    {selectedPhoto.description ||
                      "No vision description was stored for this frame."}
                  </p>

                  {scorePct !== null && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-muted-foreground tabular-nums">
                        <span>Curatorial Quality Score</span>
                        <span className="text-foreground font-medium">
                          {selectedPhoto.score?.toFixed(1)} / 10
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${scorePct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      Indexed Tags
                    </div>
                    {selectedPhoto.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedPhoto.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-mono text-foreground/85"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs font-mono text-muted-foreground">
                        No tags indexed
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      Stored JSON Shape
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-border bg-background/80 p-3.5 font-mono text-[11px] leading-relaxed text-foreground/85">
                      <code>{storedJsonPreview}</code>
                    </pre>
                  </div>
                </motion.div>
              )}

              {activeTab === "palette" && (
                <motion.div
                  key={`palette-${selectedPhoto.id}`}
                  id="sim-panel-palette"
                  role="tabpanel"
                  aria-labelledby="sim-tab-palette"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-6"
                >
                  <p className="text-sm text-foreground/80 font-sans leading-relaxed max-w-[65ch]">
                    Sharp resizes each upload to a{" "}
                    <code className="font-mono text-xs text-primary">64×64</code> raw pixel
                    buffer before{" "}
                    <code className="font-mono text-xs text-primary">
                      extractQuantizedPalette
                    </code>{" "}
                    clusters 5 representative hex swatches. Select any swatch to copy.
                  </p>

                  {selectedPhoto.colors.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {selectedPhoto.colors.map((hex) => {
                        const isCopied = copiedHex === hex;
                        return (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => copyToClipboard(hex)}
                            className="group text-left rounded-lg border border-border bg-background p-2 space-y-2 hover:border-foreground/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            <div
                              className="h-20 w-full rounded-md border border-foreground/10"
                              style={{ backgroundColor: hex }}
                            />
                            <div className="flex items-center justify-between gap-1 font-mono text-[11px] tabular-nums">
                              <span className="uppercase text-foreground font-medium">
                                {isCopied ? "Copied" : hex}
                              </span>
                              {isCopied ? (
                                <Check className="h-3 w-3 text-primary shrink-0" />
                              ) : (
                                <Copy className="h-3 w-3 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs font-mono text-muted-foreground">
                      No color swatches stored for this frame.
                    </p>
                  )}
                </motion.div>
              )}

              {activeTab === "exif" && (
                <motion.div
                  key={`exif-${selectedPhoto.id}`}
                  id="sim-panel-exif"
                  role="tabpanel"
                  aria-labelledby="sim-tab-exif"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                >
                  <dl className="divide-y divide-border font-mono text-xs tabular-nums">
                    {exifRows.map(([label, value]) => (
                      <div
                        key={label}
                        className="py-3 flex items-baseline justify-between gap-4"
                      >
                        <dt className="uppercase tracking-wider text-muted-foreground">
                          {label}
                        </dt>
                        <dd className="text-foreground font-medium text-right">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              )}

              {activeTab === "encoding" && (
                <motion.div
                  key={`encoding-${selectedPhoto.id}`}
                  id="sim-panel-encoding"
                  role="tabpanel"
                  aria-labelledby="sim-tab-encoding"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-6"
                >
                  <p className="text-sm text-foreground/80 font-sans leading-relaxed max-w-[65ch]">
                    Sharp measures exact source geometry before generating two WebP deliverables for Cloudflare R2, locking each gallery frame ahead of image download so page layouts never shift.
                  </p>

                  <dl className="divide-y divide-border border-y border-border font-mono text-xs tabular-nums">
                    <div className="py-3 flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground uppercase tracking-wider">
                        Source Dimensions
                      </dt>
                      <dd className="text-foreground font-medium">
                        {selectedPhoto.width > 0 && selectedPhoto.height > 0
                          ? `${selectedPhoto.width} × ${selectedPhoto.height} px`
                          : "Recorded at upload"}
                      </dd>
                    </div>
                    <div className="py-3 flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground uppercase tracking-wider">
                        Main Exhibition WebP
                      </dt>
                      <dd className="text-primary font-medium">
                        ≤ 2048px · 80% quality · Cloudflare R2
                      </dd>
                    </div>
                    <div className="py-3 flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground uppercase tracking-wider">
                        Timeline Thumbnail
                      </dt>
                      <dd className="text-foreground font-medium">
                        ≤ 300px · 75% quality · Cloudflare R2
                      </dd>
                    </div>
                    <div className="py-3 flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground uppercase tracking-wider">
                        Locked Aspect Ratio
                      </dt>
                      <dd className="text-foreground font-medium">
                        {selectedPhoto.aspectRatio.toFixed(2)}
                      </dd>
                    </div>
                  </dl>

                  <div className="space-y-2">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      Viewport-Fit Frame Rule
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-border bg-background/80 p-3.5 font-mono text-[11px] leading-relaxed text-foreground/85">
                      <code>{`width: min(100%, calc((100vh - 90px) * ${selectedPhoto.aspectRatio.toFixed(2)}))`}</code>
                    </pre>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
