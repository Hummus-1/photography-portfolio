"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Copy } from "lucide-react";

interface PipelineStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  sourceFile: string;
  tech: string[];
  summary: string;
  details: string[];
  codeSnippet: string;
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: "ingestion",
    number: "01",
    title: "EXIF & Field Metadata",
    subtitle: "Client & binary header parsing",
    sourceFile: "src/app/api/upload/route.ts",
    tech: ["exifr", "TypeScript", "GPS"],
    summary:
      "Browser-side resizing can strip camera headers before a file ever reaches the server. Reading EXIF in the client first—with a server-side binary fallback—keeps camera body, lens optic, exposure triangle, capture time, and GPS coordinates intact for the ledger and spatial index.",
    details: [
      "Accepts pre-extracted clientExif JSON when available so browser-side resizing never strips original camera headers.",
      "Falls back to exifr.parse(buffer, { tiff: true, xmp: true, gps: true }) on the raw binary stream.",
      "Normalizes shutter speed fractions (e.g. 1/500s), f-stops, focal length, and coordinates for spatial indexing.",
    ],
    codeSnippet: `// src/app/api/upload/route.ts
const rawExif = await exifr.parse(buffer, {
  tiff: true,
  xmp: true,
  gps: true,
});

const exif = {
  camera: rawExif.Make && rawExif.Model ? \`\${rawExif.Make} \${rawExif.Model}\` : null,
  lens: rawExif.LensModel || rawExif.Lens || null,
  iso: rawExif.ISO || rawExif.ISOSpeedRatings || null,
  aperture: rawExif.FNumber ? \`f/\${rawExif.FNumber}\` : null,
  focal_length: rawExif.FocalLength ? \`\${rawExif.FocalLength}mm\` : null,
};`,
  },
  {
    id: "processing",
    number: "02",
    title: "Dual WebP & Color Quantization",
    subtitle: "Sharp resizing & 64×64 palette sampling",
    sourceFile: "src/app/api/upload/route.ts",
    tech: ["sharp", "WebP", "extractQuantizedPalette"],
    summary:
      "To let each series tint its surrounding gallery walls without ever shifting the photograph itself, Sharp encodes crisp 2048px and 300px WebP deliverables while sampling a 64×64 buffer through extractQuantizedPalette for five dominant tonal swatches.",
    details: [
      "Main exhibition WebP: constrained inside 2048×2048px at 80% quality without enlarging smaller originals.",
      "Timeline thumbnail WebP: constrained inside 300×300px at 75% quality for instant scrubbing and preloaders.",
      "Palette extraction: resizes to 64×64 raw RGB pixels and runs extractQuantizedPalette(..., 3, 5) for 5 hex swatches.",
    ],
    codeSnippet: `// src/app/api/upload/route.ts
const metadata = await sharpImg.metadata();
const aspect_ratio = parseFloat(((metadata.width || 2000) / (metadata.height || 2000)).toFixed(2));

const sampleBuffer = await sharpImg.resize(64, 64, { fit: "cover" }).raw().toBuffer();
const color_palette = extractQuantizedPalette(new Uint8Array(sampleBuffer), 3, 5);

const optimizedBuffer = await sharp(buffer)
  .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
  .webp({ quality: 80 })
  .toBuffer();`,
  },
  {
    id: "ai-vision",
    number: "03",
    title: "Vision Metadata & Scoring",
    subtitle: "Llama 3.2 11B Vision JSON mode",
    sourceFile: "src/app/api/upload/route.ts",
    tech: ["Cloudflare Workers AI", "Llama 3.2 11B", "EXIF Rules"],
    summary:
      "Hand-tagging hundreds of travel frames breaks flow. Sending a 1024px preview to Cloudflare Workers AI in JSON mode writes an editorial caption, quality score, and normalized tags—then deterministic rules fold in capture hour and camera body.",
    details: [
      "Enforces strict JSON output matching { description, tags, score } with resilient fallback parsing.",
      "Applies time-of-day rules from EXIF DateTimeOriginal (tagging 'night' and capture year automatically).",
      "Appends camera-body tags when present and caps the normalized tag list at 10 entries.",
    ],
    codeSnippet: `// src/app/api/upload/route.ts
const cfResponse = await fetch(
  \`https://api.cloudflare.com/client/v4/accounts/\${cfAccountId}/ai/run/@cf/meta/llama-3.2-11b-vision-instruct\`,
  {
    method: "POST",
    headers: { Authorization: \`Bearer \${cfApiToken}\`, "Content-Type": "application/json" },
    body: JSON.stringify({
      image: imageBytes,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: JSON_SCHEMA_PROMPT }],
    }),
  }
);`,
  },
  {
    id: "storage",
    number: "04",
    title: "Cloudflare R2 & Supabase RLS",
    subtitle: "Zero-egress objects & relational index",
    sourceFile: "supabase/migrations/20260704233400_init.sql",
    tech: ["Cloudflare R2", "@aws-sdk/client-s3", "Supabase RLS"],
    summary:
      "High-resolution photography demands zero-egress delivery alongside strict editorial privacy for unpublished drafts. Cloudflare R2 serves immutable WebP binaries while Supabase Row Level Security separates public exhibition reads from authenticated admin curation.",
    details: [
      "Cloudflare R2 stores main and thumbnail WebP assets via S3-compatible PutObjectCommand with zero egress fees.",
      "PostgreSQL links photos to albums with ON DELETE CASCADE and indexes album_id, sort_order, and album slugs.",
      "Public RLS policies expose only photos belonging to published albums; writes require verified admin JWTs.",
    ],
    codeSnippet: `-- supabase/migrations/20260704233400_init.sql
CREATE TABLE public.photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  album_id UUID REFERENCES public.albums(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  aspect_ratio NUMERIC(4,2) NOT NULL,
  tags TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
  color_palette TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
  exif JSONB DEFAULT '{}'::JSONB NOT NULL
);`,
  },
  {
    id: "presentation",
    number: "05",
    title: "Darkroom Exhibition Client",
    subtitle: "Zero-CLS framing & optical controls",
    sourceFile: "src/components/photo-card.tsx",
    tech: ["Next.js 16", "React 19", "Lenis", "Framer Motion"],
    summary:
      "Portrait frames should never clip off the bottom of a laptop screen, and galleries should never jump as images stream in. Precomputed aspect ratios lock each mount to the viewport height while Lenis scroll and reduced-motion parallax pace the sequence.",
    details: [
      "Fits standalone frames inside viewport height via min(100%, calc((100vh - 90px) * aspect_ratio)).",
      "Applies gentle opposing scroll parallax across multi-column desktop rows, disabled under prefers-reduced-motion.",
      "Integrates ImageGuard anti-drag protection, IntersectionObserver timelines, and the F/1.4 ↔ F/22 ApertureToggle.",
    ],
    codeSnippet: `// src/components/photo-card.tsx
<motion.div
  className="group cursor-pointer select-none mx-auto w-full"
  style={{
    width: fillWidth
      ? "100%"
      : \`min(100%, calc((100vh - 90px) * \${photo.aspect_ratio || 1.5}))\`,
  }}
>
  <ProgressiveImage src={photo.url} thumbnailSrc={photo.thumbnail_url} aspectRatio={...} />
</motion.div>`,
  },
];

export function ArchitectureDiagram() {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeStep = PIPELINE_STEPS[activeStepIndex];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeStep.codeSnippet);
      setCopiedId(activeStep.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard write unavailable in restricted contexts
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Stage Rail */}
      <div
        role="tablist"
        aria-label="Cloud ingestion pipeline stages"
        aria-orientation="vertical"
        className="lg:col-span-4 border-t border-border divide-y divide-border border-b"
      >
        {PIPELINE_STEPS.map((step, idx) => {
          const isActive = idx === activeStepIndex;
          return (
            <button
              key={step.id}
              id={`stage-tab-${step.id}`}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={`stage-panel-${step.id}`}
              onClick={() => setActiveStepIndex(idx)}
              className={`w-full text-left px-4 py-4 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                isActive
                  ? "bg-card text-foreground"
                  : "bg-transparent text-muted-foreground hover:bg-card/50 hover:text-foreground"
              }`}
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isActive ? "text-primary font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {step.number}
                </span>
                <div className="min-w-0">
                  <div className="font-serif text-base font-bold text-foreground truncate">
                    {step.title}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground truncate mt-0.5">
                    {step.subtitle}
                  </div>
                </div>
              </div>
              <ArrowRight
                className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                  isActive ? "text-primary translate-x-0.5" : "text-muted-foreground/40"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Right Inspection Sheet */}
      <div className="lg:col-span-8 rounded-xl border border-border bg-card overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep.id}
            id={`stage-panel-${activeStep.id}`}
            role="tabpanel"
            aria-labelledby={`stage-tab-${activeStep.id}`}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Editorial Overview */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                  {activeStep.title}
                </h3>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  Stage {activeStep.number} of {String(PIPELINE_STEPS.length).padStart(2, "0")}
                </span>
              </div>

              <p className="text-sm sm:text-base text-foreground/80 font-sans leading-relaxed max-w-[65ch]">
                {activeStep.summary}
              </p>

              {/* Compact Tech Stack Strip */}
              <div className="flex flex-wrap items-center gap-2">
                {activeStep.tech.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded-full border border-border bg-background font-mono text-[11px] text-foreground/85"
                  >
                    {item}
                  </span>
                ))}
              </div>

              {/* Processing Steps */}
              <ul className="border-t border-border divide-y divide-border">
                {activeStep.details.map((detail, idx) => (
                  <li
                    key={idx}
                    className="py-3 flex items-baseline gap-3 text-sm text-foreground/80 font-sans leading-relaxed"
                  >
                    <span className="font-mono text-[11px] tabular-nums text-primary shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Source Ledger (no fake window chrome) */}
            <div className="border-t border-border bg-muted/50 dark:bg-background/70">
              <div className="px-5 py-3 border-b border-border flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-muted-foreground truncate">
                  {activeStep.sourceFile}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-background text-xs font-mono text-foreground/80 hover:text-foreground hover:border-foreground/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {copiedId === activeStep.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-primary" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-5 text-xs leading-relaxed font-mono text-foreground/90">
                <code>{activeStep.codeSnippet}</code>
              </pre>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
