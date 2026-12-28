"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import { ArrowRight, Images } from "lucide-react";
import { Album, Photo } from "@/lib/types";
import { ColorPalettePill } from "@/components/color-palette-pill";
import {
  ensureAccessibleContrast,
  selectBestAccentColor,
} from "@/lib/color-utils";
import { ViewfinderBrackets } from "@/components/ui/viewfinder-brackets";
import { ExifSpecBadge, useArchivalTheme } from "@/components/darkroom";
import { MonoLedger } from "@/components/archive-plate";

import { HoverEffectMode } from "./home-view";

export interface AlbumWithPhotos extends Album {
  photos?: Photo[];
}

interface HomeCollectionsProps {
  albums: AlbumWithPhotos[];
  hoverEffect?: HoverEffectMode;
}

function formatDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  try {
    const dateObj = new Date(dateStr);
    if (isNaN(dateObj.getTime())) return dateStr;
    return dateObj.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return dateStr;
  }
}

function getLocationLabel(album: AlbumWithPhotos): string | null {
  if (album.location_path && album.location_path.length > 0) {
    if (album.location_path.length >= 2) {
      const last = album.location_path[album.location_path.length - 1].name;
      const country =
        album.location_path.find((n) => n.type === "country")?.name ||
        album.location_path[0].name;
      return last === country ? last : `${last}, ${country}`;
    }
    return album.location_path[0].name;
  }
  return album.location || null;
}

function FeaturedSeriesRow({
  album,
  index,
  canvasHex,
}: {
  album: AlbumWithPhotos;
  index: number;
  canvasHex: string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isHighlighted = isHovered || isFocused;

  const isEven = index % 2 === 0;
  const albumHref = `/album/${album.slug}`;
  const highlightColor = selectBestAccentColor(
    album.cover_color_palette,
    "#d96b27",
    album.custom_hero_color,
    canvasHex
  );
  const textHighlightColor = ensureAccessibleContrast(
    highlightColor,
    canvasHex,
    4.5
  );

  const locationLabel = getLocationLabel(album);
  const dateLabel = formatDate(album.date);
  const photoCount = album.photos?.length || 0;

  const ledgerParts = [locationLabel, dateLabel].filter(
    (part): part is string => Boolean(part)
  );

  const coverPhoto =
    album.photos?.find((p) => p.url === album.cover_image_url) ||
    album.photos?.[0];
  const exif = coverPhoto?.exif;
  const realExifParts = [
    exif?.focal_length,
    exif?.aperture,
    exif?.shutter,
    exif?.iso ? `ISO ${exif.iso}` : null,
  ].filter(Boolean);
  const exifSpec = realExifParts.length > 0 ? realExifParts.join(" • ") : null;

  const hoverHandlers = {
    onMouseEnter: () => setIsHovered(true),
    onMouseLeave: () => setIsHovered(false),
    onFocus: () => setIsFocused(true),
    onBlur: () => setIsFocused(false),
  };

  return (
    <article
      id={`album-${album.slug || album.id}`}
      style={
        {
          "--album-highlight": highlightColor,
          "--album-text-highlight": textHighlightColor,
        } as React.CSSProperties
      }
      className="w-full py-12 sm:py-16 md:py-24 flex items-center justify-center relative scroll-mt-20 overflow-x-clip"
    >
      <div className="px-4 sm:px-6 md:px-12 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-16 items-center">
        {/* Image Frame Side — photo leads on mobile (order-1) */}
        <div
          className={`order-1 lg:col-span-7 ${
            isEven ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <Link
            href={albumHref}
            tabIndex={-1}
            aria-hidden="true"
            data-highlighted={isHighlighted ? "true" : undefined}
            {...hoverHandlers}
            className="group block rounded-2xl sm:rounded-3xl focus-visible:outline-none"
          >
            {album.cover_image_url ? (
              <ProgressiveImage
                src={album.cover_image_url}
                thumbnailSrc={coverPhoto?.thumbnail_url}
                dominantColor={
                  album.cover_color_palette?.[0] || coverPhoto?.color_palette?.[0]
                }
                alt={album.title}
                aspectRatio="16/10"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 95vw, 850px"
                hoverEffect="editorial"
                frame="archival"
                ringColor={highlightColor}
                protectedImage
              >
                <ViewfinderBrackets
                  color={highlightColor}
                  size="md"
                  mode="hover"
                />
                {exifSpec && <ExifSpecBadge spec={exifSpec} />}
              </ProgressiveImage>
            ) : (
              <div className="w-full p-1.5 sm:p-2 rounded-2xl sm:rounded-3xl border border-border bg-card">
                <div className="w-full aspect-[16/10] rounded-xl sm:rounded-2xl bg-muted flex items-center justify-center font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  No preview frame
                </div>
              </div>
            )}
          </Link>
        </div>

        {/* Text Details Side — single keyboard focus stop via title link */}
        <div
          className={`order-2 space-y-4 sm:space-y-5 lg:col-span-5 ${
            isEven ? "lg:order-1" : "lg:order-2"
          }`}
        >
          {ledgerParts.length > 0 && (
            <MonoLedger items={ledgerParts} highlightFirst />
          )}

          <h3>
            <Link
              href={albumHref}
              {...hoverHandlers}
              className={`inline-flex items-center min-h-[44px] sm:min-h-0 rounded-sm font-serif text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.02em] leading-[1.08] text-balance transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                isHighlighted
                  ? "text-[var(--album-text-highlight)]"
                  : "text-foreground"
              }`}
            >
              {album.title}
            </Link>
          </h3>

          {album.cover_color_palette && (
            <ColorPalettePill colors={album.cover_color_palette} />
          )}

          {album.description && (
            <p className="text-foreground/75 leading-relaxed text-sm sm:text-base font-sans max-w-[54ch] line-clamp-3">
              {album.description}
            </p>
          )}

          <div className="pt-3 sm:pt-4 border-t border-border flex items-center justify-between gap-4">
            <Link
              href={albumHref}
              tabIndex={-1}
              {...hoverHandlers}
              className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 py-1 text-xs font-mono uppercase tracking-[0.14em] font-semibold border-b transition-colors duration-300 ${
                isHighlighted
                  ? "text-[var(--album-text-highlight)] border-[var(--album-text-highlight)]"
                  : "text-foreground border-foreground/30"
              }`}
            >
              <span>Open Series</span>
              <ArrowRight
                aria-hidden="true"
                className={`h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transform-none shrink-0 ${
                  isHighlighted ? "translate-x-1" : ""
                }`}
              />
            </Link>
            {photoCount > 0 && (
              <span className="font-mono text-xs uppercase tracking-[0.14em] tabular-nums text-muted-foreground">
                {photoCount} {photoCount === 1 ? "Still" : "Stills"}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function HomeCollections({ albums }: HomeCollectionsProps) {
  const { canvasHex } = useArchivalTheme();

  return (
    <section
      id="featured-collections"
      className="w-full pt-10 sm:pt-14 md:pt-16 relative scroll-mt-20"
    >
      {/* Header Bar */}
      <div className="px-4 sm:px-6 md:px-12 max-w-7xl mx-auto">
        <div className="border-b border-border pb-5 sm:pb-6">
          <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.75rem] font-bold tracking-[-0.02em] leading-[1.08] text-foreground">
            Curated Collections
          </h2>
        </div>
      </div>

      {albums.length === 0 ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-16 sm:py-24">
          <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
            <Images aria-hidden="true" className="h-7 w-7 mx-auto text-muted-foreground" />
            <p className="font-serif text-xl font-bold text-foreground">
              No featured series published yet
            </p>
            <p className="font-sans text-sm text-muted-foreground max-w-md mx-auto">
              Browse the{" "}
              <Link
                href="/destinations"
                className="underline underline-offset-4 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              >
                Spatial Index
              </Link>{" "}
              to explore published locations across the archive.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {albums.map((album, index) => (
            <FeaturedSeriesRow
              key={album.id}
              album={album}
              index={index}
              canvasHex={canvasHex}
            />
          ))}
        </div>
      )}
    </section>
  );
}
