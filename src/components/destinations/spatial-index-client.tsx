"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  getHeroGlowOpacity,
  selectBestAccentColor,
  selectBestSecondaryColor,
} from "@/lib/color-utils";
import { ArchiveIndexList, ArchivePlate, MonoLedger } from "@/components/archive-plate";
import { useArchivalTheme } from "@/components/darkroom";
import {
  PageHero,
  PageHeroVariantSwitcher,
  PAGE_HERO_VARIANTS,
  type PageHeroVariant,
} from "@/components/page-hero";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import type { SpatialDestination, SpatialIndexData } from "@/lib/locations";

function formatCoordinates(lat: number | null, lng: number | null): string | null {
  if (lat === null || lng === null) return null;
  const latStr = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? "N" : "S"}`;
  const lngStr = `${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? "E" : "W"}`;
  return `${latStr}, ${lngStr}`;
}

function formatPlural(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

const LeadDestinationPlate = React.memo(function LeadDestinationPlate({
  dest,
  canvasHex,
  onActivate,
}: {
  dest: SpatialDestination;
  canvasHex: string;
  onActivate: (id: string) => void;
}) {
  const plateAccent = selectBestAccentColor(
    dest.coverPalette,
    "#6184D8",
    dest.customHeroColor,
    canvasHex
  );
  const coords = formatCoordinates(dest.lat, dest.lng);

  const ledgerParts: string[] = [];
  if (dest.isoCode) ledgerParts.push(dest.isoCode.toUpperCase());
  ledgerParts.push(dest.continentName);
  if (coords) ledgerParts.push(coords);
  if (dest.yearRange) ledgerParts.push(dest.yearRange);

  const visibleSubLocations = dest.subLocations.slice(0, 5);
  const hiddenSubCount = Math.max(0, dest.subLocations.length - visibleSubLocations.length);

  return (
    <ArchivePlate
      href={dest.href}
      layout="horizontal"
      horizontalBreakpoint="lg"
      titleAs="h2"
      titleSize="lead"
      title={dest.name}
      meta={ledgerParts}
      highlightFirstMeta={Boolean(dest.isoCode)}
      accentColor={plateAccent}
      onActivate={() => onActivate(dest.id)}
      image={{
        src: dest.coverUrl,
        thumbnailSrc: dest.coverThumbnailUrl,
        dominantColor: dest.coverPalette?.[0],
        alt: `${dest.name} — ${dest.leadAlbumTitle}`,
        sizes: "(max-width: 1024px) 100vw, 760px",
        priority: true,
      }}
      interactiveFooter={
        <div className="space-y-4 pt-1">
          <div className="space-y-1.5">
            <MonoLedger
              items={
                dest.hasOwnPage
                  ? [
                      `${String(dest.albumCount).padStart(2, "0")} Series`,
                      formatPlural(dest.totalStills, "Still", "Stills"),
                    ]
                  : [
                      "Single Series",
                      formatPlural(dest.totalStills, "Still", "Stills"),
                    ]
              }
            />

            {!dest.hasOwnPage && (
              <p className="font-sans text-sm sm:text-base text-foreground/80 leading-relaxed pt-1">
                {dest.leadAlbumTitle}
              </p>
            )}
          </div>

          {dest.hasOwnPage && dest.previewFrames.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Series Frames
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {dest.previewFrames.map((frame) => (
                  <Link
                    key={frame.albumId}
                    href={`/album/${frame.slug}`}
                    title={frame.title}
                    aria-label={`Open series ${frame.title}`}
                    className="group/thumb block rounded-md border border-border/80 bg-card/40 overflow-hidden hover:border-foreground/35 transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <ProgressiveImage
                      src={frame.url}
                      thumbnailSrc={frame.thumbnailUrl ?? undefined}
                      dominantColor={frame.dominantColor ?? undefined}
                      alt={frame.title}
                      aspectRatio="16/10"
                      quality={60}
                      hoverEffect="subtle"
                      protectedImage
                      sizes="140px"
                      containerClassName="rounded-md"
                      className="rounded-md"
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {visibleSubLocations.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Places within {dest.name}
              </span>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
                {visibleSubLocations.map((sub, idx) => (
                  <React.Fragment key={sub.id}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-muted-foreground opacity-45">
                        ·
                      </span>
                    )}
                    <Link
                      href={sub.href}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center py-2 sm:py-1 text-foreground/80 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                    >
                      {sub.name}
                    </Link>
                  </React.Fragment>
                ))}
                {hiddenSubCount > 0 && (
                  <>
                    <span aria-hidden="true" className="text-muted-foreground opacity-45">
                      ·
                    </span>
                    <Link
                      href={dest.href}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center py-2 sm:py-1 text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                    >
                      +{hiddenSubCount} more
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="pt-1">
            <Link
              href={dest.href}
              className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 font-mono text-xs uppercase tracking-[0.14em] text-foreground hover:text-primary border-b border-foreground/30 hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
            >
              <span>
                {dest.hasOwnPage ? `Enter ${dest.name} Archive` : "Open Series"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      }
    />
  );
});

const DestinationArchivePlate = React.memo(function DestinationArchivePlate({
  dest,
  canvasHex,
  onActivate,
}: {
  dest: SpatialDestination;
  canvasHex: string;
  onActivate: (id: string) => void;
}) {
  const plateAccent = selectBestAccentColor(
    dest.coverPalette,
    "#6184D8",
    dest.customHeroColor,
    canvasHex
  );
  const coords = formatCoordinates(dest.lat, dest.lng);

  const ledgerParts: string[] = [];
  if (dest.isoCode) ledgerParts.push(dest.isoCode.toUpperCase());
  ledgerParts.push(coords || dest.continentName);
  ledgerParts.push(`${String(dest.albumCount).padStart(2, "0")} Series`);
  ledgerParts.push(formatPlural(dest.totalStills, "Still", "Stills"));

  const visibleSubLocations = dest.subLocations.slice(0, 4);
  const hiddenSubCount = Math.max(0, dest.subLocations.length - visibleSubLocations.length);

  return (
    <ArchivePlate
      href={dest.href}
      layout="vertical"
      titleAs="h3"
      titleSize="archive"
      showTitleArrow
      title={dest.name}
      meta={ledgerParts}
      highlightFirstMeta={Boolean(dest.isoCode)}
      accentColor={plateAccent}
      onActivate={() => onActivate(dest.id)}
      image={{
        src: dest.coverUrl,
        thumbnailSrc: dest.coverThumbnailUrl,
        dominantColor: dest.coverPalette?.[0],
        alt: `${dest.name} — ${dest.leadAlbumTitle}`,
        sizes: "(max-width: 768px) 100vw, 600px",
      }}
      interactiveFooter={
        visibleSubLocations.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
            {visibleSubLocations.map((sub, idx) => (
              <React.Fragment key={sub.id}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-muted-foreground opacity-45">
                    ·
                  </span>
                )}
                <Link
                  href={sub.href}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center py-2 sm:py-1 text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                >
                  {sub.name}
                </Link>
              </React.Fragment>
            ))}
            {hiddenSubCount > 0 && (
              <>
                <span aria-hidden="true" className="text-muted-foreground opacity-45">
                  ·
                </span>
                <Link
                  href={dest.href}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center py-2 sm:py-1 text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                >
                  +{hiddenSubCount} more
                </Link>
              </>
            )}
          </div>
        ) : undefined
      }
    />
  );
});

const SingleDispatchPlate = React.memo(function SingleDispatchPlate({
  dest,
  canvasHex,
  onActivate,
}: {
  dest: SpatialDestination;
  canvasHex: string;
  onActivate: (id: string) => void;
}) {
  const plateAccent = selectBestAccentColor(
    dest.coverPalette,
    "#6184D8",
    dest.customHeroColor,
    canvasHex
  );

  const ledgerParts: string[] = [];
  if (dest.isoCode) ledgerParts.push(dest.isoCode.toUpperCase());
  ledgerParts.push(dest.yearRange || dest.continentName);
  ledgerParts.push(formatPlural(dest.totalStills, "Still", "Stills"));

  return (
    <ArchivePlate
      href={dest.href}
      layout="vertical"
      titleAs="h3"
      titleSize="default"
      title={dest.name}
      meta={ledgerParts}
      highlightFirstMeta={Boolean(dest.isoCode)}
      accentColor={plateAccent}
      onActivate={() => onActivate(dest.id)}
      image={{
        src: dest.coverUrl,
        thumbnailSrc: dest.coverThumbnailUrl,
        dominantColor: dest.coverPalette?.[0],
        alt: `${dest.name} — ${dest.leadAlbumTitle}`,
        sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 410px",
      }}
    >
      <p className="font-sans text-sm text-muted-foreground group-hover:text-foreground/80 transition-colors line-clamp-1">
        {dest.leadAlbumTitle}
      </p>
    </ArchivePlate>
  );
});

const HERO_CHANGE_EVENT = "spatial-hero-change";

function subscribeHeroVariant(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  window.addEventListener(HERO_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(HERO_CHANGE_EVENT, callback);
  };
}

function getHeroVariantSnapshot(): PageHeroVariant {
  if (typeof window === "undefined") return "aperture-dial";
  const param = new URLSearchParams(window.location.search).get("hero");
  if (param && PAGE_HERO_VARIANTS.some((v) => v.id === param)) {
    return param as PageHeroVariant;
  }
  return "aperture-dial";
}

function getHeroVariantServerSnapshot(): PageHeroVariant {
  return "aperture-dial";
}

export function SpatialIndexClient({ data }: { data: SpatialIndexData }) {
  const { destinations, continents, totals } = data;
  const [selectedContinentId, setSelectedContinentId] = useState<string>("all");
  const [activeDestId, setActiveDestId] = useState<string | null>(
    destinations[0]?.id ?? null
  );
  const heroVariant = useSyncExternalStore(
    subscribeHeroVariant,
    getHeroVariantSnapshot,
    getHeroVariantServerSnapshot
  );

  const handleSelectHeroVariant = useCallback((next: PageHeroVariant) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("hero", next);
    window.history.replaceState(null, "", url.toString());
    window.dispatchEvent(new Event(HERO_CHANGE_EVENT));
    if (window.scrollY > 240) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const { isLight, canvasHex } = useArchivalTheme();

  const visibleDestinations = useMemo(() => {
    if (selectedContinentId === "all") return destinations;
    return destinations.filter((d) => d.continentId === selectedContinentId);
  }, [destinations, selectedContinentId]);

  const activeContinent = useMemo(
    () => continents.find((c) => c.id === selectedContinentId) ?? null,
    [continents, selectedContinentId]
  );

  const activeDestination = useMemo(() => {
    if (visibleDestinations.length === 0) return null;
    return (
      visibleDestinations.find((d) => d.id === activeDestId) ??
      visibleDestinations[0]
    );
  }, [visibleDestinations, activeDestId]);

  const liveAccent = selectBestAccentColor(
    activeDestination?.coverPalette,
    "#6184D8",
    activeDestination?.customHeroColor,
    canvasHex
  );
  const liveSecondary = selectBestSecondaryColor(
    activeDestination?.coverPalette,
    liveAccent
  );
  const glowOpacity = getHeroGlowOpacity(liveAccent, !isLight);

  const archiveDestinations = useMemo(
    () => visibleDestinations.filter((d) => d.hasOwnPage),
    [visibleDestinations]
  );
  const singleDestinations = useMemo(
    () => visibleDestinations.filter((d) => !d.hasOwnPage),
    [visibleDestinations]
  );

  const leadDestination =
    archiveDestinations[0] ??
    (singleDestinations.length === 1 ? singleDestinations[0] : null);
  const remainingArchiveDestinations =
    archiveDestinations.length > 0 ? archiveDestinations.slice(1) : [];
  const gridSingleDestinations =
    archiveDestinations.length === 0 && singleDestinations.length === 1
      ? []
      : singleDestinations;

  const regionalArchives = useMemo(
    () => continents.filter((c) => c.hasOwnPage && c.href),
    [continents]
  );

  const heroMetrics = useMemo(
    () => [
      {
        value: totals.continents,
        label: totals.continents === 1 ? "Continent" : "Continents",
      },
      {
        value: totals.destinations,
        label: totals.destinations === 1 ? "Destination" : "Destinations",
      },
      { value: totals.series, label: "Series" },
      {
        value: totals.stills,
        label: totals.stills === 1 ? "Still" : "Stills",
      },
    ],
    [totals]
  );

  const continentFilterStrip =
    continents.length > 0 ? (
      <div className="py-1 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div
          role="group"
          aria-label="Filter destinations by continent"
          className="flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em]"
        >
          <button
            type="button"
            aria-pressed={selectedContinentId === "all"}
            onClick={() => setSelectedContinentId("all")}
            className={`relative min-h-[44px] inline-flex items-center py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm tabular-nums ${
              selectedContinentId === "all"
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>All ({totals.destinations})</span>
            {selectedContinentId === "all" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-primary"
              />
            )}
          </button>

          {continents.map((continent) => {
            const isActive = selectedContinentId === continent.id;
            return (
              <button
                key={continent.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedContinentId(continent.id)}
                className={`relative min-h-[44px] inline-flex items-center py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm tabular-nums ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>
                  {continent.name} ({continent.destinationCount})
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeContinent?.hasOwnPage && activeContinent.href && (
          <Link
            href={activeContinent.href}
            className="inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
          >
            <span>Explore {activeContinent.name} Archive</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        )}
      </div>
    ) : undefined;

  return (
    <div className="w-full">
      <PageHero
        title="Spatial Index"
        subtitle="Photographic monographs indexed by geography — from multi-series regional archives to single-expedition dispatches."
        metrics={heroMetrics}
        variant={heroVariant}
        accent={liveAccent}
        secondary={liveSecondary}
        glowOpacity={glowOpacity}
        isLight={isLight}
        bottomSlot={continentFilterStrip}
      />

      {/* Main Atlas Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-12 sm:py-16 space-y-16 sm:space-y-24">
        {visibleDestinations.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground">
              No destinations in this region yet
            </h2>
            <p className="font-sans text-sm text-muted-foreground max-w-md mx-auto">
              Select another region or return to the full spatial index.
            </p>
            {selectedContinentId !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedContinentId("all")}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 border border-border rounded-full font-mono text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Show All Destinations
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Lead Horizontal Folio Plate */}
            {leadDestination && (
              <section aria-label="Featured destination">
                <LeadDestinationPlate
                  dest={leadDestination}
                  canvasHex={canvasHex}
                  onActivate={setActiveDestId}
                />
              </section>
            )}

            {/* Multi-Series Destination Archives Grid */}
            {remainingArchiveDestinations.length > 0 && (
              <section
                aria-label="Multi-series destination archives"
                className="pt-12 sm:pt-16 border-t border-border"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-10 gap-y-14 lg:gap-y-16">
                  {remainingArchiveDestinations.map((dest) => (
                    <DestinationArchivePlate
                      key={dest.id}
                      dest={dest}
                      canvasHex={canvasHex}
                      onActivate={setActiveDestId}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Single-Series Dispatches */}
            {gridSingleDestinations.length > 0 && (
              <section className="space-y-8 sm:space-y-10">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.015em] text-foreground">
                    {archiveDestinations.length > 0
                      ? "Single-Series Dispatches"
                      : "Published Destinations"}
                  </h2>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-muted-foreground">
                    Direct to Monograph ·{" "}
                    {formatPlural(gridSingleDestinations.length, "Place", "Places")}
                  </span>
                </div>

                <div
                  className={
                    gridSingleDestinations.length === 2
                      ? "grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12"
                      : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 lg:gap-x-8 gap-y-12"
                  }
                >
                  {gridSingleDestinations.map((dest) => (
                    <SingleDispatchPlate
                      key={dest.id}
                      dest={dest}
                      canvasHex={canvasHex}
                      onActivate={setActiveDestId}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Closing Regional Archives Index */}
            {selectedContinentId === "all" && (
              <ArchiveIndexList
                title="Regional Archives"
                ariaLabel="Regional archives"
                topBorder
                items={regionalArchives.map((continent) => ({
                  id: continent.id,
                  name: continent.name,
                  href: continent.href!,
                  meta: `${formatPlural(continent.destinationCount, "Place", "Places")} · ${String(
                    continent.albumCount
                  ).padStart(2, "0")} Series`,
                }))}
              />
            )}
          </>
        )}
      </div>

      <PageHeroVariantSwitcher
        value={heroVariant}
        onChange={handleSelectHeroVariant}
      />
    </div>
  );
}
