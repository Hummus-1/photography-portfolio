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
import { PageHero } from "@/components/page-hero";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import type { SpatialDestination, SpatialIndexData } from "@/lib/locations";

function formatPlural(count: number, singular: string, plural: string): string {
  return `${count.toLocaleString("en-US")} ${count === 1 ? singular : plural}`;
}

function SubLocationLinks({
  subLocations,
  parentHref,
  maxVisible,
  tone = "archive",
}: {
  subLocations: SpatialDestination["subLocations"];
  parentHref: string;
  maxVisible: number;
  tone?: "lead" | "archive";
}) {
  if (subLocations.length === 0) return null;
  const visible = subLocations.slice(0, maxVisible);
  const hiddenCount = Math.max(0, subLocations.length - visible.length);
  const linkToneClass =
    tone === "lead" ? "text-foreground/80" : "text-muted-foreground";

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-[0.12em]">
      {visible.map((sub, idx) => (
        <React.Fragment key={sub.id}>
          {idx > 0 && (
            <span aria-hidden="true" className="text-muted-foreground opacity-45">
              ·
            </span>
          )}
          <Link
            href={sub.href}
            className={`min-h-[44px] sm:min-h-0 inline-flex items-center py-2 sm:py-1 ${linkToneClass} hover:text-[var(--plate-accent)] transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm`}
          >
            {sub.name}
          </Link>
        </React.Fragment>
      ))}
      {hiddenCount > 0 && (
        <>
          <span aria-hidden="true" className="text-muted-foreground opacity-45">
            ·
          </span>
          <Link
            href={parentHref}
            className="min-h-[44px] sm:min-h-0 inline-flex items-center py-2 sm:py-1 text-muted-foreground hover:text-[var(--plate-accent)] transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
          >
            +{hiddenCount} more
          </Link>
        </>
      )}
    </div>
  );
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

  const ledgerParts: string[] = [];
  if (dest.isoCode) ledgerParts.push(dest.isoCode.toUpperCase());
  ledgerParts.push(dest.continentName);
  if (dest.yearRange) ledgerParts.push(dest.yearRange);

  const framesGridClass =
    dest.previewFrames.length === 1
      ? "grid grid-cols-1 max-w-[180px] gap-2.5"
      : dest.previewFrames.length === 2
      ? "grid grid-cols-2 max-w-[360px] gap-2.5"
      : "grid grid-cols-3 gap-2.5";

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
              <div className={framesGridClass}>
                {dest.previewFrames.map((frame) => (
                  <Link
                    key={frame.albumId}
                    href={`/album/${frame.slug}`}
                    title={frame.title}
                    aria-label={`Open series ${frame.title}`}
                    className="group/thumb block rounded-md border border-border/80 bg-card/40 overflow-hidden hover:border-[var(--plate-accent)] transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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

          {dest.subLocations.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Places within {dest.name}
              </span>
              <SubLocationLinks
                subLocations={dest.subLocations}
                parentHref={dest.href}
                maxVisible={5}
                tone="lead"
              />
            </div>
          )}

          <div className="pt-1">
            <Link
              href={dest.href}
              className="group/cta inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 font-mono text-xs uppercase tracking-[0.14em] text-foreground hover:text-[var(--plate-accent)] border-b border-foreground/30 hover:border-[var(--plate-accent)] transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
            >
              <span>
                {dest.hasOwnPage ? `Enter ${dest.name} Archive` : "Open Series"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 transition-transform motion-reduce:transform-none" />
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

  const ledgerParts: string[] = [];
  if (dest.isoCode) ledgerParts.push(dest.isoCode.toUpperCase());
  ledgerParts.push(dest.continentName);
  ledgerParts.push(`${String(dest.albumCount).padStart(2, "0")} Series`);
  ledgerParts.push(formatPlural(dest.totalStills, "Still", "Stills"));

  return (
    <ArchivePlate
      href={dest.href}
      layout="vertical"
      titleAs="h2"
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
        dest.subLocations.length > 0 ? (
          <SubLocationLinks
            subLocations={dest.subLocations}
            parentHref={dest.href}
            maxVisible={4}
            tone="archive"
          />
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

const REGION_CHANGE_EVENT = "spatial-region-change";

function subscribeRegion(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  window.addEventListener(REGION_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(REGION_CHANGE_EVENT, callback);
  };
}

function getRegionParamSnapshot(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("region")?.toLowerCase() ?? "";
}

function getRegionParamServerSnapshot(): string {
  return "";
}

export function SpatialIndexClient({ data }: { data: SpatialIndexData }) {
  const { destinations, continents, totals } = data;
  const regionParam = useSyncExternalStore(
    subscribeRegion,
    getRegionParamSnapshot,
    getRegionParamServerSnapshot
  );
  const [activeDestId, setActiveDestId] = useState<string | null>(
    destinations[0]?.id ?? null
  );

  const selectedContinentId = useMemo(() => {
    if (!regionParam) return "all";
    const matched = continents.find(
      (c) =>
        c.slug?.toLowerCase() === regionParam || c.id.toLowerCase() === regionParam
    );
    return matched?.id ?? "all";
  }, [continents, regionParam]);

  const handleSelectContinent = useCallback(
    (nextId: string) => {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (nextId === "all") {
        url.searchParams.delete("region");
      } else {
        const target = continents.find((c) => c.id === nextId);
        url.searchParams.set("region", target?.slug || nextId);
      }
      window.history.pushState(null, "", url.toString());
      window.dispatchEvent(new Event(REGION_CHANGE_EVENT));
    },
    [continents]
  );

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

  const heroMetrics = useMemo(() => {
    if (totals.destinations === 0) return [];
    if (activeContinent) {
      return [
        {
          value: activeContinent.destinationCount.toLocaleString("en-US"),
          label: activeContinent.destinationCount === 1 ? "Destination" : "Destinations",
        },
        {
          value: activeContinent.albumCount.toLocaleString("en-US"),
          label: "Series",
        },
        {
          value: activeContinent.totalStills.toLocaleString("en-US"),
          label: activeContinent.totalStills === 1 ? "Still" : "Stills",
        },
      ];
    }
    return [
      {
        value: totals.continents.toLocaleString("en-US"),
        label: totals.continents === 1 ? "Continent" : "Continents",
      },
      {
        value: totals.destinations.toLocaleString("en-US"),
        label: totals.destinations === 1 ? "Destination" : "Destinations",
      },
      {
        value: totals.series.toLocaleString("en-US"),
        label: "Series",
      },
      {
        value: totals.stills.toLocaleString("en-US"),
        label: totals.stills === 1 ? "Still" : "Stills",
      },
    ];
  }, [totals, activeContinent]);

  const filterAnnouncement = activeContinent
    ? `Filtered to ${activeContinent.name}: ${formatPlural(
        visibleDestinations.length,
        "destination",
        "destinations"
      )}.`
    : `Showing all ${formatPlural(
        visibleDestinations.length,
        "destination",
        "destinations"
      )}.`;

  const continentFilterStrip =
    continents.length > 0 ? (
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div
          role="group"
          aria-label="Filter destinations by continent"
          className="flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-xs uppercase tracking-[0.14em]"
        >
          <button
            type="button"
            aria-pressed={selectedContinentId === "all"}
            onClick={() => handleSelectContinent("all")}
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
                className="absolute inset-x-0 bottom-0 h-[2px] transition-colors duration-300"
                style={{ backgroundColor: liveAccent }}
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
                onClick={() => handleSelectContinent(continent.id)}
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
                    className="absolute inset-x-0 bottom-0 h-[2px] transition-colors duration-300"
                    style={{ backgroundColor: liveAccent }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeContinent?.hasOwnPage && activeContinent.href && (
          <Link
            href={activeContinent.href}
            className="inline-flex items-center gap-1.5 min-h-[44px] py-2 font-mono text-xs uppercase tracking-[0.14em] text-foreground/80 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
          >
            <span className="border-b border-border hover:border-foreground/50 pb-0.5 transition-colors">
              Open {activeContinent.name} Exhibition
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        )}
      </div>
    ) : undefined;

  return (
    <div className="w-full">
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {filterAnnouncement}
      </p>

      <PageHero
        title="Spatial"
        italicSuffix="Index"
        subtitle="Photographs organized by place — explore multi-series destination archives or jump straight into single-trip stories."
        metrics={heroMetrics}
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
                onClick={() => handleSelectContinent("all")}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 border border-border rounded-full font-mono text-xs uppercase tracking-[0.14em] text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
                  <span className="font-mono text-xs uppercase tracking-[0.14em] tabular-nums text-muted-foreground">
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
    </div>
  );
}
