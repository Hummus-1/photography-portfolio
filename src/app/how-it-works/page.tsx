import { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { EXIFData } from "@/lib/types";
import { Navigation } from "@/components/navigation";
import { ArchitectureDiagram } from "@/components/how-it-works/architecture-diagram";
import {
  PipelineSimulator,
  WorkbenchSample,
} from "@/components/how-it-works/pipeline-simulator";
import { ApertureDemo } from "@/components/how-it-works/aperture-demo";

export const metadata: Metadata = {
  title: "How Dani's Stills Works | Architecture & Media Pipeline",
  description:
    "Darkroom notebook detailing how Dani's Stills preserves EXIF headers, quantizes series palettes, curates monograph layouts, blocks AI scrapers, and renders zero-CLS photography galleries.",
};

export const revalidate = 3600;

interface RawPhotoRow {
  id: string;
  url: string | null;
  thumbnail_url: string | null;
  width: number | null;
  height: number | null;
  aspect_ratio: number | null;
  location: string | null;
  tags: string[] | null;
  color_palette: string[] | null;
  exif: EXIFData | null;
  score: number | string | null;
  description: string | null;
}

interface RawAlbumRow {
  id: string;
  title: string;
  slug: string | null;
  location: string | null;
  cover_image_url: string | null;
  photos: RawPhotoRow[] | null;
}

function makeShortLabel(title: string): string {
  const words = title.trim().split(/\s+/);
  let label = words.slice(0, 2).join(" ");
  if (label.length < 12 && words.length > 2) {
    const threeWords = words.slice(0, 3).join(" ");
    if (threeWords.length <= 20) label = threeWords;
  }
  return label.length > 20 ? `${label.slice(0, 19).trimEnd()}…` : label;
}

function photoRichnessScore(photo: RawPhotoRow, coverUrl: string | null): number {
  let rank = 0;
  if (coverUrl && photo.url === coverUrl) rank += 4;
  if (Array.isArray(photo.color_palette) && photo.color_palette.length > 0) rank += 3;
  if (photo.description) rank += 2;
  if (Array.isArray(photo.tags) && photo.tags.length > 0) rank += 2;
  if (photo.exif?.camera) rank += 2;
  if (photo.score !== null && photo.score !== undefined) rank += 1;
  return rank;
}

async function getWorkbenchSamples(): Promise<WorkbenchSample[]> {
  try {
    const { data, error } = await supabase
      .from("albums_with_locations")
      .select(`
        id,
        title,
        slug,
        location,
        cover_image_url,
        date,
        photos (
          id,
          url,
          thumbnail_url,
          width,
          height,
          aspect_ratio,
          location,
          tags,
          color_palette,
          exif,
          score,
          description
        )
      `)
      .eq("is_published", true)
      .order("date", { ascending: false })
      .limit(8);

    if (error || !data || data.length === 0) {
      return [];
    }

    const albums = data as unknown as RawAlbumRow[];
    const samples: WorkbenchSample[] = [];

    for (const album of albums) {
      if (samples.length >= 3) break;
      const validPhotos = (album.photos ?? []).filter((p): p is RawPhotoRow & { url: string } =>
        Boolean(p?.url)
      );
      if (validPhotos.length === 0) continue;

      const bestPhoto = [...validPhotos].sort(
        (a, b) =>
          photoRichnessScore(b, album.cover_image_url) -
          photoRichnessScore(a, album.cover_image_url)
      )[0];

      const numericScore =
        typeof bestPhoto.score === "number"
          ? bestPhoto.score
          : bestPhoto.score !== null &&
            bestPhoto.score !== undefined &&
            Number.isFinite(Number(bestPhoto.score))
          ? Number(bestPhoto.score)
          : null;

      const numericRatio =
        typeof bestPhoto.aspect_ratio === "number" && bestPhoto.aspect_ratio > 0
          ? bestPhoto.aspect_ratio
          : Number(bestPhoto.aspect_ratio) > 0
          ? Number(bestPhoto.aspect_ratio)
          : 1.5;

      samples.push({
        id: bestPhoto.id,
        shortLabel: makeShortLabel(album.title),
        albumTitle: album.title,
        albumSlug: album.slug ?? null,
        location: bestPhoto.location || album.location || "Published Archive",
        url: bestPhoto.url,
        thumbnailUrl: bestPhoto.thumbnail_url ?? undefined,
        width: Number(bestPhoto.width) || 0,
        height: Number(bestPhoto.height) || 0,
        aspectRatio: numericRatio,
        colors: Array.isArray(bestPhoto.color_palette) ? bestPhoto.color_palette : [],
        description: bestPhoto.description ?? null,
        score: numericScore,
        tags: Array.isArray(bestPhoto.tags) ? bestPhoto.tags : [],
        exif: bestPhoto.exif ?? {},
        isLiveArchive: true,
      });
    }

    return samples;
  } catch {
    return [];
  }
}

const SYSTEM_SPECS = [
  ["Framework", "Next.js 16 · React 19"],
  ["Storage", "Cloudflare R2"],
  ["Database", "Supabase Postgres"],
  ["Vision", "Llama 3.2 11B"],
] as const;

const SECTION_INDEX = [
  { href: "#pipeline", label: "Pipeline" },
  { href: "#workbench", label: "Live Archive" },
  { href: "#optics", label: "Optics" },
  { href: "#craft", label: "Craft & Defense" },
] as const;

const CRAFT_AND_DEFENSE = [
  {
    title: "Sequencing Like a Print Monograph",
    tag: "curate-layout · auto-fill",
    summary:
      "An automated exhibition curator evaluates orientation balance, chromatic harmony, and pacing rhythm across every uploaded roll—recommending hero covers with rationale and pairing vertical frames into editorial diptychs and triptychs instead of dumping uniform grid tiles.",
  },
  {
    title: "Six-Layer Anti-AI & Image Defense",
    tag: "robots.ts · TDM · ImageGuard",
    summary:
      "Search engines stay welcome while 20 AI scrapers (GPTBot, ClaudeBot, CCBot, Google-Extended, Bytespider, and peers) are disallowed in robots.ts. Global X-Robots-Tag: noai, noimageai headers, EU/W3C TDM reservation meta tags, noimageindex rules, and client-side ImageGuard anti-drag shields protect originals across every route.",
  },
  {
    title: "Why Every Album Tints Its Own Gallery Walls",
    tag: "color-utils.ts · --hero-accent",
    summary:
      "Rather than forcing one fixed brand accent over warm sunsets and cold glaciers alike, contrast-checked helpers pick a primary and secondary accent from each cover's quantized palette to light hero backdrops, 35mm rangefinder brackets, and location pins—while leaving the photographs untouched.",
  },
  {
    title: "Spatial Indexing & Quiet Reading",
    tag: "ISO Locations · Lenis",
    summary:
      "GPS headers and location trees group series by continent and ISO country code on the Spatial Index, while precomputed aspect ratios fit tall portraits inside the viewport, Lenis smooth scrolling respects prefers-reduced-motion, and inline SVG grain adds tactile warmth with zero asset egress.",
  },
] as const;

const COLOPHON_STRIP = [
  {
    label: "Runtime",
    value: "Next.js 16 · React 19 · TypeScript 5",
  },
  {
    label: "Storage & Data",
    value: "Cloudflare R2 · Supabase Postgres + RLS",
  },
  {
    label: "Vision & Imaging",
    value: "Llama 3.2 11B · Sharp · Exifr",
  },
  {
    label: "Interface",
    value: "Tailwind v4 · Base UI · Framer Motion · Lenis",
  },
] as const;

export default async function HowItWorksPage() {
  const samples = await getWorkbenchSamples();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300 selection:bg-primary selection:text-primary-foreground">
      <Navigation />

      <main id="main-content" tabIndex={-1} className="flex-grow w-full scroll-mt-20 outline-none py-12 sm:py-16 md:py-24 px-4 sm:px-6 md:px-12">
        <div className="max-w-7xl mx-auto space-y-20 sm:space-y-28">
          {/* Opening Masthead */}
          <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 sm:pb-16 border-b border-border">
            <div className="lg:col-span-8 space-y-5">
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.025em] leading-[1.05] text-balance text-foreground">
                How Dani&apos;s Stills Works
              </h1>
              <p className="text-base sm:text-lg text-foreground/80 font-sans leading-relaxed max-w-[65ch]">
                Most portfolio templates flatten photography into generic masonry tiles and strip away the craft behind each frame. This archive is built around the opposite premise: keeping camera headers intact, letting each series tint its own gallery walls, sequencing stills like a print monograph, and defending originals from unauthorized AI scraping.
              </p>
            </div>

            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-8 space-y-5">
              <dl className="divide-y divide-border border-y border-border font-mono text-xs">
                {SYSTEM_SPECS.map(([label, value]) => (
                  <div
                    key={label}
                    className="py-2.5 flex items-baseline justify-between gap-4"
                  >
                    <dt className="uppercase tracking-wider text-muted-foreground">{label}</dt>
                    <dd className="text-foreground font-medium text-right">{value}</dd>
                  </div>
                ))}
              </dl>

              <nav
                aria-label="Colophon sections"
                className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-widest"
              >
                {SECTION_INDEX.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>
          </header>

          {/* Pipeline Architecture */}
          <section id="pipeline" className="scroll-mt-24 space-y-8">
            <div className="space-y-2 max-w-[65ch]">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                From Camera File to Exhibition Wall
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-sans leading-relaxed">
                Each stage protects a different piece of photographic truth—metadata, tone, semantics, permanence, and proportion—before a frame ever reaches the browser.
              </p>
            </div>

            <ArchitectureDiagram />
          </section>

          {/* Live Archive Workbench */}
          <section id="workbench" className="scroll-mt-24 space-y-8 pt-12 border-t border-border">
            <div className="space-y-2 max-w-[65ch]">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                Inspect Live Frames from the Archive
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-sans leading-relaxed">
                Select a published still below to examine the actual Llama 3.2 JSON output, 64×64 quantized swatches, EXIF ledger, and aspect-locked dimensions stored in production.
              </p>
            </div>

            <PipelineSimulator samples={samples} />
          </section>

          {/* Optical Aperture Theme Switcher */}
          <section id="optics" className="scroll-mt-24 space-y-8 pt-12 border-t border-border">
            <div className="space-y-2 max-w-[65ch]">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                An Aperture Ring Instead of a Theme Toggle
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-sans leading-relaxed">
                Light and dark polarity behave like exposure stops: step through the diaphragm from sunlit Archival Matte paper to low-glare Obsidian Darkroom.
              </p>
            </div>

            <ApertureDemo />
          </section>

          {/* Craft & Defense Editorial Notes */}
          <section id="craft" className="scroll-mt-24 space-y-8 pt-12 border-t border-border">
            <div className="space-y-2 max-w-[65ch]">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                Built for Still Photography
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-sans leading-relaxed">
                Beyond upload and storage, four systems govern how collections are sequenced, tinted, protected, and read.
              </p>
            </div>

            <div className="border-y border-border divide-y divide-border">
              {CRAFT_AND_DEFENSE.map((note, idx) => (
                <article
                  key={note.title}
                  className="py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-baseline"
                >
                  <div className="lg:col-span-5 flex items-baseline gap-4">
                    <span className="font-mono text-xs tabular-nums text-primary shrink-0">
                      0{idx + 1}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-serif text-xl font-bold text-foreground">
                        {note.title}
                      </h3>
                      <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                        {note.tag}
                      </div>
                    </div>
                  </div>
                  <p className="lg:col-span-7 text-sm sm:text-base text-foreground/80 font-sans leading-relaxed max-w-[65ch]">
                    {note.summary}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Compact Colophon Strip */}
          <section aria-label="Technical stack summary" className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-border divide-y sm:divide-y-0 sm:divide-x divide-border font-mono text-xs">
              {COLOPHON_STRIP.map((item) => (
                <div key={item.label} className="py-4 sm:px-5 first:sm:pl-0 last:sm:pr-0 space-y-1">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {item.label}
                  </div>
                  <div className="text-foreground/90 font-medium leading-relaxed">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Editorial Closing Band */}
          <section className="pt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
                See the archive in motion.
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground font-sans leading-relaxed max-w-lg">
                Browse published photo series, inspect live EXIF overlays, or navigate collections by geographic coordinates.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-mono text-xs uppercase tracking-widest font-semibold hover:opacity-90 active:translate-y-px transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span>Explore Exhibition</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/destinations"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-background text-foreground font-mono text-xs uppercase tracking-widest font-semibold hover:border-foreground/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span>Spatial Index</span>
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="w-full py-12 px-4 sm:px-6 md:px-12 border-t border-border bg-background text-xs font-mono uppercase tracking-widest text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-center sm:text-left">
            <span>© {new Date().getFullYear()} Daniel García. All Rights Reserved.</span>
            <span className="hidden sm:inline text-border">•</span>
            <span className="text-[11px] normal-case tracking-normal">
              No AI Training / Text &amp; Data Mining Reserved
            </span>
          </div>
          <span className="text-[11px]">Architecture &amp; System Colophon</span>
        </div>
      </footer>
    </div>
  );
}
