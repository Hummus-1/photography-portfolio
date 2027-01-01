"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { ArrowDown, ArrowRight, Compass } from "lucide-react";
import { Album, Photo } from "@/lib/types";
import { selectBestAccentColor } from "@/lib/color-utils";
import { useArchivalTheme } from "@/components/darkroom";
import { InfiniteSpiral, InfiniteSpiralItem } from "@/components/ui/infinite-spiral";

interface HeroShowcaseProps {
  featuredAlbums?: (Album & { photos?: Photo[] })[];
  hoverEffect?: string;
}

const MAX_SPIRAL_ITEMS = 16;

function getOptimizedSpiralUrl(url: string): string {
  try {
    const { props } = getImageProps({
      src: url,
      alt: "",
      width: 420,
      height: 300,
      quality: 75,
    });
    return props.src || url;
  } catch {
    return url;
  }
}

function getAlbumSubtitle(album: Album): string {
  const parts: string[] = [];
  const path = album.location_path;
  if (path && path.length > 0) {
    const country = path.find((n) => n.type === "country");
    const last = path[path.length - 1];
    if (country && last && country.name !== last.name) {
      parts.push(`${last.name}, ${country.name}`);
    } else {
      parts.push(last?.name || country?.name || path[0].name);
    }
  } else if (album.location) {
    parts.push(album.location);
  }

  if (album.date) {
    const year = new Date(album.date).getUTCFullYear();
    if (Number.isFinite(year)) parts.push(String(year));
  }

  return parts.join(" · ");
}

function buildSpiralItems(
  albums: (Album & { photos?: Photo[] })[],
  canvasHex: string
): InfiniteSpiralItem[] {
  if (!albums || albums.length === 0) return [];

  const seenUrls = new Set<string>();
  const collected: InfiniteSpiralItem[] = [];

  const albumMeta = albums.map((album) => {
    const coverPhoto =
      album.photos?.find((p) => p.url === album.cover_image_url) || album.photos?.[0];
    const palette =
      album.cover_color_palette && album.cover_color_palette.length > 0
        ? album.cover_color_palette
        : coverPhoto?.color_palette;
    const accentColor = selectBestAccentColor(
      palette,
      "#6184D8",
      album.custom_hero_color,
      canvasHex
    );
    const subtitle = getAlbumSubtitle(album);
    const href = `/album/${album.slug || album.id}`;

    const candidates: { url: string; dominantColor?: string }[] = [];
    if (album.cover_image_url) {
      candidates.push({
        url: album.cover_image_url,
        dominantColor: palette?.[0],
      });
    }
    if (album.photos) {
      for (const p of album.photos) {
        if (p.url && p.url !== album.cover_image_url) {
          candidates.push({
            url: p.url,
            dominantColor: p.color_palette?.[0] || palette?.[0],
          });
        }
      }
    }

    return {
      album,
      accentColor,
      subtitle,
      href,
      candidates,
    };
  });

  // Round-robin across featured albums, continuing until MAX_SPIRAL_ITEMS or all unique stills are exhausted
  let pass = 0;
  while (collected.length < MAX_SPIRAL_ITEMS) {
    let addedInPass = 0;
    for (const meta of albumMeta) {
      if (collected.length >= MAX_SPIRAL_ITEMS) break;
      const candidate = meta.candidates[pass];
      if (!candidate || seenUrls.has(candidate.url)) continue;

      seenUrls.add(candidate.url);
      collected.push({
        id: `${meta.album.id}-${pass}`,
        src: getOptimizedSpiralUrl(candidate.url),
        alt: `${meta.album.title}${meta.subtitle ? ` — ${meta.subtitle}` : ""}`,
        href: meta.href,
        title: meta.album.title,
        subtitle: meta.subtitle,
        accentColor: meta.accentColor,
        dominantColor: candidate.dominantColor,
      });
      addedInPass += 1;
    }
    if (addedInPass === 0) break;
    pass += 1;
  }

  return collected;
}

export function HeroShowcase({ featuredAlbums = [] }: HeroShowcaseProps) {
  const { canvasHex } = useArchivalTheme();

  const spiralItems = useMemo(
    () => buildSpiralItems(featuredAlbums, canvasHex),
    [featuredAlbums, canvasHex]
  );

  const [activeId, setActiveId] = useState<string | null>(null);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [clearHoverId, setClearHoverId] = useState(0);

  const activeItem = useMemo(() => {
    if (spiralItems.length === 0) return null;
    return spiralItems.find((item) => item.id === activeId) || spiralItems[0];
  }, [spiralItems, activeId]);

  const handleActiveChange = useCallback((item: InfiniteSpiralItem) => {
    setActiveId((prev) => (prev === item.id ? prev : item.id));
  }, []);

  const handleScrollToCollections = () => {
    if (typeof window === "undefined") return;
    const el = document.getElementById("featured-collections");
    if (!el) return;
    const lenis = (
      window as unknown as {
        lenis?: {
          scrollTo?: (
            target: HTMLElement,
            opts?: { offset?: number; duration?: number }
          ) => void;
        };
      }
    ).lenis;
    if (typeof lenis?.scrollTo === "function") {
      lenis.scrollTo(el, { offset: -80, duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full overflow-x-clip border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Title, Editorial Copy & Clear Action Hierarchy */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div className="space-y-4 sm:space-y-5">
              <h1 className="font-serif text-[clamp(2.85rem,6.2vw,5.5rem)] font-bold tracking-[-0.025em] leading-[0.96] text-foreground text-balance">
                Daniel García
                <br />
                <span className="font-normal italic text-foreground/65">
                  Visual Journal.
                </span>
              </h1>

              <p className="font-sans text-sm sm:text-base md:text-lg text-foreground/75 leading-relaxed max-w-[46ch]">
                A personal photography archive documenting journeys through wild landscapes, coastal atmospheres, and quiet spaces.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {featuredAlbums.length > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={handleScrollToCollections}
                    className="inline-flex items-center justify-center gap-2 bg-foreground text-background min-h-[44px] px-5 sm:px-7 py-3 rounded-full text-xs font-mono uppercase tracking-[0.12em] font-semibold hover:bg-primary hover:text-primary-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all cursor-pointer group whitespace-nowrap"
                  >
                    <span>View Collections</span>
                    <ArrowDown
                      aria-hidden="true"
                      className="h-3.5 w-3.5 group-hover:translate-y-0.5 transition-transform duration-300 motion-reduce:transform-none shrink-0"
                    />
                  </button>

                  <Link
                    href="/destinations"
                    className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-5 sm:px-6 py-3 rounded-full border border-border bg-background text-foreground font-mono text-xs uppercase tracking-[0.12em] font-semibold hover:border-foreground/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all whitespace-nowrap"
                  >
                    <span>Spatial Index</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform motion-reduce:transform-none"
                    />
                  </Link>
                </>
              ) : (
                <Link
                  href="/destinations"
                  className="inline-flex items-center justify-center gap-2 bg-foreground text-background min-h-[44px] px-5 sm:px-7 py-3 rounded-full text-xs font-mono uppercase tracking-[0.12em] font-semibold hover:bg-primary hover:text-primary-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-all group whitespace-nowrap"
                >
                  <span>Explore Spatial Index</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-300 motion-reduce:transform-none shrink-0"
                  />
                </Link>
              )}
            </div>
          </div>

          {/* Right Column: Interactive 3D Infinite Spiral, Plaque & Controls (shared hover lock) */}
          <div
            onMouseEnter={() => setIsStageHovered(true)}
            onMouseLeave={() => {
              setIsStageHovered(false);
              setClearHoverId((n) => n + 1);
            }}
            className="lg:col-span-6 w-full flex flex-col items-center"
          >
            {spiralItems.length > 0 ? (
              <>
                <InfiniteSpiral
                  items={spiralItems}
                  cardWidth={184}
                  cardHeight={126}
                  radius={196}
                  verticalSpacing={68}
                  paused={isStageHovered}
                  preserveHoverOnLeave
                  clearHoverId={clearHoverId}
                  onActiveChange={handleActiveChange}
                  className="h-[340px] sm:h-[480px] lg:h-[560px] w-full"
                />

                {activeItem && (
                  <div className="w-full max-w-xl mt-2 pt-3 border-t border-border">
                    <Link
                      href={activeItem.href || "#featured-collections"}
                      className="group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 py-1 min-h-[44px] sm:min-h-0 rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className="inline-flex items-center gap-2 font-serif text-base sm:text-lg font-bold tracking-[-0.01em] text-foreground group-hover:text-primary leading-snug transition-colors">
                        <span>{activeItem.title}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all motion-reduce:transform-none"
                        />
                      </span>
                      {activeItem.subtitle && (
                        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground shrink-0">
                          {activeItem.subtitle}
                        </span>
                      )}
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full max-w-md aspect-[4/3] rounded-2xl border border-border bg-card flex flex-col items-center justify-center p-8 text-center space-y-3">
                <Compass aria-hidden="true" className="w-8 h-8 text-muted-foreground" />
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  Awaiting Published Series
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
