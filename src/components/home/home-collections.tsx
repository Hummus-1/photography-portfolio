"use client";

import Link from "next/link";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Calendar, ArrowRight, Images } from "lucide-react";
import { Album, Photo } from "@/lib/types";
import { ColorPalettePill } from "@/components/color-palette-pill";
import { selectBestAccentColor } from "@/lib/color-utils";
import { ViewfinderBrackets } from "@/components/ui/viewfinder-brackets";
import { ExifSpecBadge } from "@/components/darkroom";

import { HoverEffectMode } from "./home-view";

export interface AlbumWithPhotos extends Album {
  photos?: Photo[];
}

interface HomeCollectionsProps {
  albums: AlbumWithPhotos[];
  hoverEffect?: HoverEffectMode;
}

export function HomeCollections({ albums }: HomeCollectionsProps) {
  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Date pending";
    try {
      const dateObj = new Date(dateStr);
      if (isNaN(dateObj.getTime())) return dateStr;
      return dateObj.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <section id="featured-collections" className="w-full pt-12 sm:pt-20 md:pt-32 relative">
      {/* Header Bar */}
      <div className="px-4 sm:px-6 md:px-12 max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-baseline border-b border-foreground/10 pb-6 sm:pb-8">
          
          <div className="md:col-span-3 flex items-center gap-3 text-xs font-mono tracking-widest uppercase text-foreground/50">
            <span className="text-primary font-bold flex items-center gap-1">
              02
            </span>
            <span className="w-6 h-px bg-foreground/20" />
            <span>Exhibition Series</span>
          </div>

          <div className="md:col-span-9 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="font-serif text-2xl min-[400px]:text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                Curated Collections
              </h2>
              <p className="text-[11px] sm:text-xs font-mono text-foreground/50 uppercase tracking-widest pt-1 sm:pt-1.5">
                Expedition Archives ({albums.length} Photo Series)
              </p>
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-foreground/40 hidden sm:block">
              Editorial Diptych Layout
            </span>
          </div>

        </div>
      </div>

      {/* Exhibition Collections Diptych List */}
      <div className="divide-y divide-foreground/10 pt-2 sm:pt-4">
        <AnimatePresence mode="popLayout">
          {albums.map((album, index) => {
            const isEven = index % 2 === 0;
            const highlightColor = selectBestAccentColor(
              album.cover_color_palette,
              "#d96b27",
              album.custom_hero_color
            );
            const seriesTag = `SERIES 0${index + 1}`;
            const coverPhoto = album.photos?.find((p) => p.url === album.cover_image_url) || album.photos?.[0];
            const exif = coverPhoto?.exif;
            const exifSpec = [
              exif?.focal_length || "35MM",
              exif?.aperture,
              exif?.shutter,
              exif?.iso ? `ISO ${exif.iso}` : null,
            ].filter(Boolean).join(" • ") || `35MM • EXP 0${index + 1} • ISO 400`;

            return (
              <motion.div
                key={album.id}
                id={`album-${album.slug || album.id}`}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                style={{
                  "--album-highlight": highlightColor,
                } as React.CSSProperties}
                className={`w-full py-12 sm:py-16 md:py-24 flex items-center justify-center transition-colors duration-300 relative group/section scroll-mt-20 ${
                  isEven ? "bg-foreground/[0.01]" : "bg-transparent"
                }`}
              >
                {/* Background Ambient Glow derived from album highlight color */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-0 group-hover/section:opacity-100 transition-opacity duration-700 blur-3xl -z-10"
                  style={{
                    background: `radial-gradient(circle at ${isEven ? "75% 50%" : "25% 50%"}, ${highlightColor}25 0%, transparent 65%)`,
                  }}
                />

                <div className="px-4 sm:px-6 md:px-12 max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
                  
                  {/* Text Details Side (5 cols on desktop) */}
                  <div className={`space-y-4 sm:space-y-6 lg:col-span-5 ${isEven ? "lg:order-1" : "lg:order-2"}`}>
                    
                    {/* Metadata Header */}
                    <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-mono tracking-widest uppercase text-foreground/60 flex-wrap">
                      <span
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded font-semibold border transition-colors shrink-0"
                        style={{
                          backgroundColor: `${highlightColor}18`,
                          borderColor: `${highlightColor}40`,
                          color: highlightColor,
                        }}
                      >
                        {seriesTag}
                      </span>
                      <span className="flex items-center gap-1.5 bg-foreground/5 border border-foreground/10 px-2.5 sm:px-3 py-1 rounded-md shrink-0">
                        <Calendar className="h-3 w-3 text-foreground/70 shrink-0" />
                        {formatDate(album.date)}
                      </span>
                      <span className="flex items-center gap-1.5 bg-foreground/5 border border-foreground/10 px-2.5 sm:px-3 py-1 rounded-md max-w-full truncate">
                        <MapPin className="h-3 w-3 shrink-0" style={{ color: highlightColor }} />
                        <span className="truncate">
                          {album.location_path && album.location_path.length > 0 ? (
                            album.location_path.length >= 2 ? (
                              `${album.location_path[album.location_path.length - 1].name}, ${
                                album.location_path.find((n) => n.type === "country")?.name || album.location_path[0].name
                              }`
                            ) : (
                              album.location_path[0].name
                            )
                          ) : (
                            album.location || "Earth"
                          )}
                        </span>
                      </span>
                    </div>

                    {/* Collection Title */}
                    <Link href={`/album/${album.slug}`} className="block group/title">
                      <h3 className="font-serif text-2xl min-[400px]:text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground group-hover/title:text-[var(--album-highlight)] transition-colors leading-[1.08] sm:leading-[1.05]">
                        {album.title}
                      </h3>
                    </Link>

                    {/* Color Swatch Pill */}
                    {album.cover_color_palette && (
                      <ColorPalettePill colors={album.cover_color_palette} />
                    )}

                    {/* Description */}
                    <p className="text-foreground/75 leading-relaxed text-sm sm:text-base font-sans">
                      {album.description}
                    </p>

                    {/* Action Button & Photos Count */}
                    <div className="pt-4 sm:pt-6 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10">
                      <Link
                        href={`/album/${album.slug}`}
                        className="inline-flex items-center gap-2 group/btn text-xs font-mono uppercase tracking-widest font-semibold border-b-2 border-foreground/30 hover:border-[var(--album-highlight)] hover:text-[var(--album-highlight)] pb-1 transition-all duration-300"
                      >
                        <span>Open Series</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform duration-300 shrink-0" />
                      </Link>

                      {album.photos && album.photos.length > 0 && (
                        <span className="text-[11px] font-mono text-foreground/50 flex items-center gap-1.5">
                          <Images className="h-3.5 w-3.5 shrink-0" />
                          {album.photos.length} Stills
                        </span>
                      )}
                    </div>

                  </div>

                  {/* Image Frame Side (7 cols on desktop) */}
                  <div className={`lg:col-span-7 ${isEven ? "lg:order-2" : "lg:order-1"}`}>
                    
                    {/* Primary Cover Image Frame with Safelight Bloom Glow */}
                    <Link
                      href={`/album/${album.slug}`}
                      className="block group rounded-2xl sm:rounded-3xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <ProgressiveImage
                        src={album.cover_image_url || "https://images.unsplash.com/photo-1517783999520-f068d7431a60?auto=format&fit=crop&q=80&w=1600"}
                        thumbnailSrc={album.photos?.[0]?.thumbnail_url}
                        dominantColor={album.cover_color_palette?.[0] || album.photos?.[0]?.color_palette?.[0]}
                        alt={album.title}
                        aspectRatio="16/10"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 95vw, 850px"
                        priority={index === 0}
                        hoverEffect="editorial"
                        frame="archival"
                        ringColor={highlightColor}
                        glow
                        frameClassName="group-hover/section:[border-color:var(--archival-border)] group-hover/section:[box-shadow:var(--archival-glow)] dark:group-hover/section:[box-shadow:var(--archival-glow-dark)]"
                      >
                        <ViewfinderBrackets color={highlightColor} size="md" mode="hover" />
                        <ExifSpecBadge spec={exifSpec} />
                      </ProgressiveImage>
                    </Link>

                  </div>

                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
