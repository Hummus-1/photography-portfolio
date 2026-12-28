"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressiveImage } from "@/components/ui/progressive-image";
import { ViewfinderBrackets } from "@/components/ui/viewfinder-brackets";

export { ViewfinderBrackets };

export function MonoLedger({
  items,
  highlightFirst = false,
  className = "",
}: {
  items: string[];
  highlightFirst?: boolean;
  className?: string;
}) {
  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        "font-mono text-xs uppercase tracking-[0.14em] tabular-nums text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1",
        className
      )}
    >
      {items.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          {idx > 0 && (
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
          )}
          <span className={idx === 0 && highlightFirst ? "text-foreground/85" : undefined}>
            {item}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

export interface PlateFrameProps {
  src: string | null;
  thumbnailSrc?: string | null;
  dominantColor?: string;
  alt: string;
  accentColor: string;
  sizes: string;
  priority?: boolean;
  aspectRatio?: number | string;
}

export function PlateFrame({
  src,
  thumbnailSrc,
  dominantColor,
  alt,
  accentColor,
  sizes,
  priority = false,
  aspectRatio = "16/10",
}: PlateFrameProps) {
  if (!src) {
    return (
      <div className="w-full p-1.5 sm:p-2 rounded-2xl sm:rounded-3xl border border-border bg-card">
        <div className="w-full aspect-[16/10] rounded-xl sm:rounded-2xl bg-muted flex items-center justify-center font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          No preview frame
        </div>
      </div>
    );
  }

  return (
    <ProgressiveImage
      src={src}
      thumbnailSrc={thumbnailSrc ?? undefined}
      dominantColor={dominantColor}
      alt={alt}
      aspectRatio={aspectRatio}
      quality={75}
      priority={priority}
      hoverEffect="editorial"
      frame="archival"
      ringColor={accentColor}
      glow
      protectedImage
      sizes={sizes}
    >
      <ViewfinderBrackets color={accentColor} size="md" mode="hover" />
    </ProgressiveImage>
  );
}

export interface ArchivePlateProps {
  href: string;
  image: {
    src: string | null;
    thumbnailSrc?: string | null;
    dominantColor?: string;
    alt: string;
    sizes: string;
    priority?: boolean;
  };
  accentColor: string;
  textAccentColor?: string;
  meta?: string[];
  highlightFirstMeta?: boolean;
  title: string;
  titleAs?: "h2" | "h3" | "h4";
  titleSize?: "lead" | "archive" | "default";
  showTitleArrow?: boolean;
  layout?: "vertical" | "horizontal";
  horizontalBreakpoint?: "md" | "lg";
  children?: React.ReactNode;
  interactiveFooter?: React.ReactNode;
  onActivate?: () => void;
}

const TITLE_SIZE_CLASSES: Record<NonNullable<ArchivePlateProps["titleSize"]>, string> = {
  lead: "font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.02em] leading-[1.08] text-balance",
  archive: "font-serif text-2xl sm:text-[1.75rem] font-bold tracking-[-0.015em] leading-snug text-balance",
  default: "font-serif text-xl sm:text-2xl font-bold tracking-[-0.015em] leading-snug text-balance",
};

export const ArchivePlate = React.memo(function ArchivePlate({
  href,
  image,
  accentColor,
  textAccentColor,
  meta,
  highlightFirstMeta = false,
  title,
  titleAs = "h3",
  titleSize = "default",
  showTitleArrow = false,
  layout = "vertical",
  horizontalBreakpoint = "md",
  children,
  interactiveFooter,
  onActivate,
}: ArchivePlateProps) {
  const Heading = titleAs;
  const isHorizontal = layout === "horizontal";
  const titleClass = TITLE_SIZE_CLASSES[titleSize];
  const plateTextAccent = textAccentColor || accentColor;
  const [isPrimaryHovered, setIsPrimaryHovered] = useState(false);
  const [isPrimaryFocused, setIsPrimaryFocused] = useState(false);
  const isPrimaryHighlighted = isPrimaryHovered || isPrimaryFocused;

  const primaryHoverHandlers = {
    onMouseEnter: () => setIsPrimaryHovered(true),
    onMouseLeave: () => setIsPrimaryHovered(false),
    onFocus: () => setIsPrimaryFocused(true),
    onBlur: () => setIsPrimaryFocused(false),
  };

  const horizontalGridClass =
    horizontalBreakpoint === "lg"
      ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
      : "grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 lg:gap-10 items-center";
  const imageColClass = isHorizontal
    ? horizontalBreakpoint === "lg"
      ? "lg:col-span-7"
      : "md:col-span-7"
    : "";
  const textColClass = isHorizontal
    ? horizontalBreakpoint === "lg"
      ? "lg:col-span-5"
      : "md:col-span-5"
    : "mt-4";

  if (interactiveFooter !== undefined) {
    return (
      <article
        onMouseEnter={onActivate}
        onFocus={onActivate}
        style={
          {
            "--plate-accent": accentColor,
            "--plate-text-accent": plateTextAccent,
          } as React.CSSProperties
        }
        className={isHorizontal ? horizontalGridClass : undefined}
      >
        <div className={imageColClass}>
          <Link
            href={href}
            tabIndex={-1}
            data-highlighted={isPrimaryHighlighted ? "true" : undefined}
            {...primaryHoverHandlers}
            className="group block rounded-2xl sm:rounded-3xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <PlateFrame
              src={image.src}
              thumbnailSrc={image.thumbnailSrc}
              dominantColor={image.dominantColor}
              alt={image.alt}
              accentColor={accentColor}
              sizes={image.sizes}
              priority={image.priority}
            />
          </Link>
        </div>

        <div className={cn("space-y-2", textColClass)}>
          {meta && meta.length > 0 && (
            <MonoLedger items={meta} highlightFirst={highlightFirstMeta} />
          )}

          <Heading>
            <Link
              href={href}
              {...primaryHoverHandlers}
              className={cn(
                "group inline-flex items-center sm:items-baseline gap-2 min-h-[44px] sm:min-h-0",
                titleClass,
                isPrimaryHighlighted ? "text-[var(--plate-text-accent)]" : "text-foreground",
                "hover:text-[var(--plate-text-accent)] transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
              )}
            >
              <span>{title}</span>
              {showTitleArrow && (
                <ArrowUpRight
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 transition-all motion-reduce:transform-none",
                    isPrimaryHighlighted
                      ? "text-[var(--plate-text-accent)] translate-x-0.5 -translate-y-0.5"
                      : "text-muted-foreground group-hover:text-[var(--plate-text-accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  )}
                />
              )}
            </Link>
          </Heading>

          {children}
          {interactiveFooter}
        </div>
      </article>
    );
  }

  return (
    <article
      onMouseEnter={onActivate}
      onFocus={onActivate}
      style={
        {
          "--plate-accent": accentColor,
          "--plate-text-accent": plateTextAccent,
        } as React.CSSProperties
      }
      className="group"
    >
      <Link
        href={href}
        className={cn(
          "block rounded-2xl sm:rounded-3xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          isHorizontal && horizontalGridClass
        )}
      >
        <div className={imageColClass}>
          <PlateFrame
            src={image.src}
            thumbnailSrc={image.thumbnailSrc}
            dominantColor={image.dominantColor}
            alt={image.alt}
            accentColor={accentColor}
            sizes={image.sizes}
            priority={image.priority}
          />
        </div>

        <div className={cn("space-y-2", textColClass)}>
          {meta && meta.length > 0 && (
            <MonoLedger items={meta} highlightFirst={highlightFirstMeta} />
          )}

          <Heading
            className={cn(
              titleClass,
              "text-foreground group-hover:text-[var(--plate-text-accent)] transition-colors",
              showTitleArrow && "inline-flex items-baseline gap-2"
            )}
          >
            <span>{title}</span>
            {showTitleArrow && (
              <ArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-[var(--plate-text-accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all motion-reduce:transform-none"
              />
            )}
          </Heading>

          {children}
        </div>
      </Link>
    </article>
  );
});

export interface ArchiveIndexItem {
  id: string;
  name: string;
  href: string;
  meta: string;
}

export function ArchiveIndexList({
  title,
  items,
  topBorder = false,
}: {
  title: string;
  ariaLabel?: string;
  items: ArchiveIndexItem[];
  topBorder?: boolean;
}) {
  const headingId = useId();
  if (items.length === 0) return null;

  const gridClass =
    items.length === 1
      ? "grid-cols-1 max-w-xl"
      : items.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      aria-labelledby={headingId}
      className={cn("space-y-5", topBorder && "border-t border-border pt-10")}
    >
      <h2
        id={headingId}
        className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.015em] text-foreground"
      >
        {title}
      </h2>
      <ul className={cn("grid gap-x-8 border-t border-border", gridClass)}>
        {items.map((item) => (
          <li key={item.id} className="border-b border-border">
            <Link
              href={item.href}
              className="group flex items-baseline justify-between gap-4 py-3.5 sm:py-4 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
            >
              <span className="font-serif text-lg sm:text-xl font-bold tracking-[-0.01em] text-foreground group-hover:text-primary transition-colors">
                {item.name}
              </span>
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] tabular-nums text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                <span>{item.meta}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all motion-reduce:transform-none"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
