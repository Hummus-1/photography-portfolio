"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProgressiveImage } from "@/components/ui/progressive-image";

export function ViewfinderBrackets({ color }: { color: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute top-3 left-3 w-3.5 h-3.5 border-t-2 border-l-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className="absolute top-3 right-3 w-3.5 h-3.5 border-t-2 border-r-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b-2 border-l-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b-2 border-r-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
        style={{ borderColor: color }}
      />
    </>
  );
}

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
      className={`font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 ${className}`}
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
  return (
    <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card/40 transition-colors duration-300 group-hover:border-foreground/25">
      {src ? (
        <ProgressiveImage
          src={src}
          thumbnailSrc={thumbnailSrc ?? undefined}
          dominantColor={dominantColor}
          alt={alt}
          aspectRatio={aspectRatio}
          quality={75}
          priority={priority}
          hoverEffect="editorial"
          protectedImage
          sizes={sizes}
          containerClassName="rounded-xl sm:rounded-xl"
          className="rounded-xl sm:rounded-xl"
        >
          <ViewfinderBrackets color={accentColor} />
        </ProgressiveImage>
      ) : (
        <div className="w-full aspect-[16/10] bg-muted flex items-center justify-center font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          No preview frame
        </div>
      )}
    </div>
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
        className={isHorizontal ? horizontalGridClass : undefined}
      >
        <div className={imageColClass}>
          <Link
            href={href}
            className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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

        <div className={`space-y-2 ${textColClass}`}>
          {meta && meta.length > 0 && (
            <MonoLedger items={meta} highlightFirst={highlightFirstMeta} />
          )}

          <Heading>
            <Link
              href={href}
              className={`group inline-flex items-baseline gap-2 ${titleClass} text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm`}
            >
              <span>{title}</span>
              {showTitleArrow && (
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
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
      className="group"
    >
      <Link
        href={href}
        className={`block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
          isHorizontal ? horizontalGridClass : ""
        }`}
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

        <div className={`space-y-1.5 ${textColClass}`}>
          {meta && meta.length > 0 && (
            <MonoLedger items={meta} highlightFirst={highlightFirstMeta} />
          )}

          <Heading
            className={`${titleClass} text-foreground group-hover:text-primary transition-colors ${
              showTitleArrow ? "inline-flex items-baseline gap-2" : ""
            }`}
          >
            <span>{title}</span>
            {showTitleArrow && (
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            )}
          </Heading>

          {children}
        </div>
      </Link>
    </article>
  );
});
