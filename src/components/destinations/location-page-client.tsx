"use client";

import React, { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { ArrowLeft } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import {
  selectBestAccentColor,
  selectBestSecondaryColor,
  getHeroGlowOpacity,
} from "@/lib/color-utils";
import {
  CircularCarousel,
  CarouselDigits,
} from "@/components/ui/circular-carousel";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import type {
  LocationAlbum,
  LocationCarouselItem,
  LocationPageResult,
  SubLocationSummary,
} from "@/lib/locations";

const Lightbox = dynamic(
  () => import("@/components/lightbox").then((mod) => mod.Lightbox),
  { ssr: false }
);

type ReadyLocationData = Extract<LocationPageResult, { status: "ready" }>;

const emptySubscribe = () => () => {};

function subscribePhoneViewport(callback: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const query = window.matchMedia("(max-width: 639px)");
  query.addEventListener?.("change", callback);
  return () => query.removeEventListener?.("change", callback);
}

function getPhoneViewportSnapshot() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(max-width: 639px)").matches;
}

function getPhoneViewportServerSnapshot() {
  return false;
}

function getOptimizedCarouselUrl(url: string): string {
  try {
    const { props } = getImageProps({
      src: url,
      alt: "",
      width: 320,
      height: 390,
      quality: 75,
    });
    return props.src || url;
  } catch {
    return url;
  }
}

const AlbumPlate = React.memo(function AlbumPlate({
  album,
  canvasHex,
  fallbackAccent,
  headingLevel = "h3",
  hidePlaceLabel,
  layout = "vertical",
}: {
  album: LocationAlbum;
  canvasHex: string;
  fallbackAccent: string;
  headingLevel?: "h3" | "h4";
  hidePlaceLabel?: string;
  layout?: "vertical" | "horizontal";
}) {
  const displayUrl = album.coverUrl;
  const year = album.date ? new Date(album.date).getFullYear() : null;
  const placeText = album.subLocationName || album.location;
  const plateAccent = selectBestAccentColor(
    album.cover_color_palette,
    fallbackAccent,
    album.custom_hero_color,
    canvasHex
  );
  const showPlace = Boolean(
    placeText && placeText.toLowerCase() !== hidePlaceLabel?.toLowerCase()
  );

  const metaParts: string[] = [];
  if (showPlace) metaParts.push(placeText!);
  if (year && Number.isFinite(year)) metaParts.push(String(year));
  metaParts.push(
    `${String(album.photoCount).padStart(2, "0")} ${
      album.photoCount === 1 ? "Still" : "Stills"
    }`
  );

  const Heading = headingLevel;
  const isHorizontal = layout === "horizontal";

  return (
    <article className="group">
      <Link
        href={`/album/${album.slug}`}
        className={`block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
          isHorizontal
            ? "grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 lg:gap-10 items-center"
            : ""
        }`}
      >
        <div
          className={`relative overflow-hidden rounded-xl border border-border/80 bg-card/40 transition-colors duration-300 group-hover:border-foreground/25 ${
            isHorizontal ? "md:col-span-7" : ""
          }`}
        >
          {displayUrl ? (
            <ProgressiveImage
              src={displayUrl}
              thumbnailSrc={album.coverThumbnailUrl ?? undefined}
              dominantColor={album.cover_color_palette?.[0]}
              alt={album.title}
              aspectRatio="16/10"
              quality={75}
              hoverEffect="editorial"
              protectedImage
              sizes={
                isHorizontal
                  ? "(max-width: 768px) 100vw, 720px"
                  : "(max-width: 768px) 100vw, 600px"
              }
              containerClassName="rounded-xl"
              className="rounded-xl"
            >
              <span
                aria-hidden="true"
                className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
                style={{ borderColor: plateAccent }}
              />
              <span
                aria-hidden="true"
                className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
                style={{ borderColor: plateAccent }}
              />
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
                style={{ borderColor: plateAccent }}
              />
              <span
                aria-hidden="true"
                className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
                style={{ borderColor: plateAccent }}
              />
            </ProgressiveImage>
          ) : (
            <div className="w-full aspect-[16/10] bg-muted flex items-center justify-center font-mono text-xs text-muted-foreground">
              No preview frame
            </div>
          )}
        </div>

        <div className={`space-y-1.5 ${isHorizontal ? "md:col-span-5" : "mt-4"}`}>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
            {metaParts.map((part, idx) => (
              <React.Fragment key={`${part}-${idx}`}>
                {idx > 0 && (
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                )}
                <span className={idx === 0 && showPlace ? "text-foreground/80" : undefined}>
                  {part}
                </span>
              </React.Fragment>
            ))}
          </div>

          <Heading className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.015em] leading-snug text-foreground group-hover:text-primary transition-colors text-balance">
            {album.title}
          </Heading>

          {album.description && (
            <p className="text-sm text-foreground/75 font-sans leading-relaxed line-clamp-3 max-w-[60ch] pt-0.5">
              {album.description}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
});

export function LocationPageClient({ data }: { data: ReadyLocationData }) {
  const {
    location,
    breadcrumbs,
    subLocations,
    albums,
    carouselItems,
    totalStills,
    accentColor,
  } = data;

  const { theme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const isPhone = useSyncExternalStore(
    subscribePhoneViewport,
    getPhoneViewportSnapshot,
    getPhoneViewportServerSnapshot
  );
  const isLight = mounted && theme === "light";
  const canvasHex = isLight ? "#faf8f5" : "#0c0d0e";

  const displayCarouselItems = useMemo(
    () =>
      carouselItems.map((item) => ({
        ...item,
        src: getOptimizedCarouselUrl(item.photo.url || item.src),
      })),
    [carouselItems]
  );

  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [hasOpenedLightbox, setHasOpenedLightbox] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"chronological" | "by-place">(
    "chronological"
  );

  const handleCarouselChange = useCallback((idx: number) => {
    setActiveCarouselIndex(idx);
  }, []);

  const handleCarouselItemClick = useCallback(
    (_item: LocationCarouselItem, idx: number, isFront: boolean) => {
      if (isFront) {
        setLightboxIndex(idx);
        setHasOpenedLightbox(true);
        setIsLightboxOpen(true);
      }
    },
    []
  );

  const handleCloseLightbox = useCallback(() => {
    setIsLightboxOpen(false);
  }, []);

  const safeCarouselIndex =
    activeCarouselIndex < carouselItems.length ? activeCarouselIndex : 0;
  const activeItem = carouselItems[safeCarouselIndex] ?? carouselItems[0];

  const activeCarouselAlbum =
    (activeItem
      ? albums.find((a) => a.slug === activeItem.albumSlug)
      : undefined) ?? albums[0];

  const activePalette =
    activeItem?.photo.color_palette && activeItem.photo.color_palette.length > 0
      ? activeItem.photo.color_palette
      : activeCarouselAlbum?.cover_color_palette || [];

  const liveAccent = selectBestAccentColor(
    activePalette,
    accentColor,
    activeCarouselAlbum?.custom_hero_color,
    canvasHex
  );
  const liveSecondary = selectBestSecondaryColor(activePalette, liveAccent);
  const glowOpacity = getHeroGlowOpacity(liveAccent, !isLight);

  const carouselPhotos = useMemo(
    () => carouselItems.map((item) => item.photo),
    [carouselItems]
  );

  const activeLightboxAlbum = useMemo(() => {
    const targetItem = carouselItems[lightboxIndex] ?? activeItem;
    if (!targetItem) return albums[0] ?? null;
    return albums.find((a) => a.slug === targetItem.albumSlug) ?? albums[0] ?? null;
  }, [albums, carouselItems, lightboxIndex, activeItem]);

  // Group albums by sub-location for the "By Place" view
  const placeGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        label: string;
        subLoc: SubLocationSummary | null;
        albums: LocationAlbum[];
      }
    >();

    for (const album of albums) {
      const label = album.subLocationName || location.name;
      const existing = map.get(label);
      if (existing) {
        existing.albums.push(album);
      } else {
        const matchedSub =
          subLocations.find(
            (s) => s.name.toLowerCase() === label.toLowerCase()
          ) ?? null;
        map.set(label, { label, subLoc: matchedSub, albums: [album] });
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => b.albums.length - a.albums.length || a.label.localeCompare(b.label)
    );
  }, [albums, location.name, subLocations]);

  const navigableSubLocations = useMemo(
    () => subLocations.filter((sub) => sub.albumCount >= 2),
    [subLocations]
  );

  // Only real sub-places count (albums tagged directly at this location don't)
  const subPlaceCount = placeGroups.filter(
    (group) => group.label.toLowerCase() !== location.name.toLowerCase()
  ).length;

  const showPlaceToggle =
    subPlaceCount >= 2 && placeGroups.some((group) => group.albums.length >= 2);

  const parentBreadcrumbs = useMemo(
    () => breadcrumbs.filter((crumb) => crumb.id !== location.id),
    [breadcrumbs, location.id]
  );

  const metaItems = useMemo(
    () => [`${albums.length} Series`, `${totalStills} Stills`],
    [albums.length, totalStills]
  );

  const renderParentTrail = (alignClass = "") => (
    <nav
      aria-label="Location hierarchy"
      className={`flex flex-wrap items-center gap-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-muted-foreground ${alignClass}`}
    >
      <Link
        href="/destinations"
        className="inline-flex items-center gap-1.5 py-1.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
      >
        <ArrowLeft className="h-3 w-3 shrink-0" />
        <span>Spatial Index</span>
      </Link>

      {parentBreadcrumbs.map((crumb) => (
        <React.Fragment key={crumb.id}>
          <span aria-hidden="true" className="opacity-45">
            /
          </span>
          {crumb.hasOwnPage ? (
            <Link
              href={`/destinations/${crumb.slug}`}
              className="py-1.5 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
            >
              {crumb.name}
            </Link>
          ) : (
            <span>{crumb.name}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );

  const renderMetaLine = (alignClass = "") => (
    <div
      className={`font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] tabular-nums text-muted-foreground flex flex-wrap items-center gap-x-2.5 gap-y-1 ${alignClass}`}
    >
      {metaItems.map((item, idx) => (
        <React.Fragment key={item}>
          {idx > 0 && (
            <span aria-hidden="true" className="opacity-50">
              ·
            </span>
          )}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="w-full">
      {/* Full-Viewport Exhibition Hero with Reactive Duotone Atmosphere */}
      <section className="relative w-full min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex flex-col justify-between border-b border-border overflow-hidden bg-background">
        {/* Reactive Duotone Darkroom Washes */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{ contain: "strict" }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
            style={{
              background: `radial-gradient(circle at 12% 10%, ${liveAccent} 0%, color-mix(in srgb, ${liveAccent} 45%, transparent) 22%, color-mix(in srgb, ${liveAccent} 12%, transparent) 42%, transparent 62%)`,
              opacity: glowOpacity * 0.85,
            }}
          />
          <div
            className="absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none"
            style={{
              background: `radial-gradient(circle at 88% 92%, ${liveSecondary} 0%, color-mix(in srgb, ${liveSecondary} 45%, transparent) 24%, color-mix(in srgb, ${liveSecondary} 12%, transparent) 44%, transparent 64%)`,
              opacity: glowOpacity * 0.65,
            }}
          />
        </div>

        {/* Quiet Parent Trail */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-12 pt-3 sm:pt-5 flex justify-center sm:justify-start">
          {renderParentTrail("justify-center sm:justify-start")}
        </div>

        {/* Center Monumental Title + Full-Bleed CircularCarousel Stage */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center py-6 sm:py-7">
          <h1 className="px-4 text-center font-serif text-[clamp(3.25rem,8.5vw,6rem)] font-bold tracking-[-0.03em] leading-[1.08] text-foreground text-balance">
            {location.name}
          </h1>

          <div className="mt-4 sm:mt-5 px-4">{renderMetaLine("justify-center")}</div>

          {carouselItems.length > 0 && (
            <div className="relative w-full mt-2 sm:mt-8 lg:mt-10">
              {/* 35mm Rangefinder Corner Reticle Brackets */}
              <div
                className="hidden sm:block absolute max-w-[1440px] mx-auto inset-x-6 md:inset-x-12 inset-y-4 pointer-events-none z-20"
                aria-hidden="true"
              >
                <span
                  className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 transition-colors duration-500"
                  style={{ borderColor: `${liveAccent}73` }}
                />
                <span
                  className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 transition-colors duration-500"
                  style={{ borderColor: `${liveAccent}73` }}
                />
                <span
                  className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 transition-colors duration-500"
                  style={{ borderColor: `${liveAccent}73` }}
                />
                <span
                  className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 transition-colors duration-500"
                  style={{ borderColor: `${liveAccent}73` }}
                />
              </div>

              <div className="w-full h-[250px] sm:h-[420px] lg:h-[490px] relative">
                {mounted && (
                  <CircularCarousel
                    key={location.id}
                    items={displayCarouselItems}
                    preset="cylinder"
                    intro="rise"
                    cardWidth={isPhone ? 190 : 265}
                    aspectRatio={0.82}
                    gap={isPhone ? 20 : 28}
                    tilt={-6}
                    perspective={2200}
                    speed={10}
                    stretch={isPhone ? 0 : 0.5}
                    depthFade={0.62}
                    fadeColor={canvasHex}
                    cornerRadius={14}
                    captions={false}
                    onChange={handleCarouselChange}
                    onItemClick={handleCarouselItemClick}
                  />
                )}
              </div>

              {activeItem && (
                <div className="mt-4 px-4 flex flex-col items-center text-center gap-1.5">
                  <div
                    key={safeCarouselIndex}
                    className="flex flex-col items-center gap-1 animate-[circular-carousel-title_520ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none"
                  >
                    <Link
                      href={`/album/${activeItem.albumSlug}`}
                      className="inline-block py-1 font-serif text-lg sm:text-xl font-bold text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                    >
                      {activeItem.title}
                    </Link>
                    {activeItem.subtitle && (
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        {activeItem.subtitle}
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[11px] leading-none uppercase tracking-[0.14em] text-muted-foreground tabular-nums inline-flex items-center gap-1.5">
                    <CarouselDigits value={safeCarouselIndex + 1} />
                    <span aria-hidden="true" className="opacity-50">
                      /
                    </span>
                    <span>{String(carouselItems.length).padStart(2, "0")}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-12 sm:py-16 space-y-14 sm:space-y-20">
        {/* Navigable Sub-Locations Index (only child locations with >= 2 series) */}
        {navigableSubLocations.length > 0 && (
          <section aria-label="Sub-locations" className="space-y-5">
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.015em] text-foreground">
              Places within {location.name}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-border">
              {navigableSubLocations.map((sub) => (
                <li key={sub.id} className="border-b border-border">
                  <Link
                    href={sub.href}
                    className="group flex items-baseline justify-between gap-4 py-3.5 sm:py-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                  >
                    <span className="font-serif text-lg sm:text-xl font-bold tracking-[-0.01em] text-foreground group-hover:text-primary transition-colors">
                      {sub.name}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                      {String(sub.albumCount).padStart(2, "0")} Series
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Published Series Section */}
        <section className="space-y-8 sm:space-y-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.015em] text-foreground">
              Published Series
            </h2>

            {showPlaceToggle && (
              <div
                role="group"
                aria-label="Series view order"
                className="inline-flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em]"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "chronological"}
                  onClick={() => setViewMode("chronological")}
                  className={`relative py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm ${
                    viewMode === "chronological"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Chronological
                  {viewMode === "chronological" && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-primary"
                    />
                  )}
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "by-place"}
                  onClick={() => setViewMode("by-place")}
                  className={`relative py-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm ${
                    viewMode === "by-place"
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  By Place
                  {viewMode === "by-place" && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-primary"
                    />
                  )}
                </button>
              </div>
            )}
          </div>

          {viewMode === "chronological" || !showPlaceToggle ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 lg:gap-x-10 lg:gap-y-14">
              {albums.map((album) => (
                <AlbumPlate
                  key={album.id}
                  album={album}
                  canvasHex={canvasHex}
                  fallbackAccent={accentColor}
                  headingLevel="h3"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-14 sm:space-y-16">
              {placeGroups.map((group) => (
                <div key={group.label} className="space-y-6">
                  <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-border">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.015em] text-foreground">
                      {group.label}
                    </h3>
                    {group.subLoc && group.subLoc.albumCount >= 2 && (
                      <Link
                        href={group.subLoc.href}
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary transition-colors py-1 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                      >
                        Explore {group.subLoc.name}
                      </Link>
                    )}
                  </div>
                  {group.albums.length === 1 ? (
                    <AlbumPlate
                      album={group.albums[0]}
                      canvasHex={canvasHex}
                      fallbackAccent={accentColor}
                      headingLevel="h4"
                      hidePlaceLabel={group.label}
                      layout="horizontal"
                    />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 lg:gap-x-10 lg:gap-y-14">
                      {group.albums.map((album) => (
                        <AlbumPlate
                          key={album.id}
                          album={album}
                          canvasHex={canvasHex}
                          fallbackAccent={accentColor}
                          headingLevel="h4"
                          hidePlaceLabel={group.label}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Lightbox for Front-Card Inspection (lazy-loaded on first open) */}
      {hasOpenedLightbox && carouselPhotos.length > 0 && (
        <Lightbox
          isOpen={isLightboxOpen}
          onClose={handleCloseLightbox}
          album={activeLightboxAlbum}
          photos={carouselPhotos}
          selectedIndex={lightboxIndex}
          onIndexChange={setLightboxIndex}
        />
      )}
    </div>
  );
}
