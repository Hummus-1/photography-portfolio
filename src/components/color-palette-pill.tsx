"use client";

import { useId, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, ChevronRight, Copy } from "lucide-react";

interface ColorPalettePillProps {
  colors?: string[];
  size?: "sm" | "md";
}

export function ColorPalettePill({ colors }: ColorPalettePillProps) {
  const swatchesId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);

  if (!colors || colors.length === 0) return null;

  const isExpanded = isPinnedOpen || isHovered;

  const handleCopy = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color);
      setCopiedColor(color);
      setTimeout(() => setCopiedColor(null), 1500);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  const gradientString = `linear-gradient(to right, ${colors.join(", ")})`;
  const displayColors = colors.slice(0, 5);
  const transitionConfig = prefersReducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 320, damping: 28 };

  return (
    <div
      className="relative py-1 select-none z-10 inline-block"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          setIsHovered(false);
          setHoveredIndex(null);
        }
      }}
    >
      <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full bg-card/90 border border-border backdrop-blur-md relative shadow-xs min-h-[44px] sm:min-h-0">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={swatchesId}
          aria-label={
            isExpanded
              ? "Collapse color palette"
              : "Expand color palette to copy hex swatches"
          }
          onClick={() => setIsPinnedOpen((prev) => !prev)}
          className="inline-flex items-center gap-2.5 py-1.5 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="text-[10px] font-mono font-medium uppercase tracking-widest text-muted-foreground pr-2 border-r border-border">
            Palette
          </span>

          <motion.span
            className="block h-4 rounded-full relative overflow-hidden shrink-0 ring-1 ring-inset ring-foreground/25"
            animate={{ width: isExpanded ? 36 : 84 }}
            transition={transitionConfig}
            style={{ background: gradientString }}
          />

          <ChevronRight
            aria-hidden="true"
            className={`h-3 w-3 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none shrink-0 ${
              isExpanded ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              id={swatchesId}
              className="flex items-center gap-0.5 flex-nowrap shrink-0 pl-0.5"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, width: 0 }}
              transition={transitionConfig}
            >
              {displayColors.map((color, index) => {
                const isCopied = copiedColor === color;
                const isColorHovered = hoveredIndex === index;
                const upperHex = color.toUpperCase();

                return (
                  <motion.div
                    key={color}
                    className="relative shrink-0"
                    initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { scale: 0.7, opacity: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 26, delay: index * 0.03 }
                    }
                  >
                    <button
                      type="button"
                      aria-label={`Copy ${upperHex}`}
                      title={`Copy ${upperHex}`}
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      onFocus={() => setHoveredIndex(index)}
                      onBlur={() => setHoveredIndex(null)}
                      onClick={() => handleCopy(color)}
                      className="min-h-[36px] min-w-[36px] sm:min-h-[28px] sm:min-w-[28px] inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 cursor-copy group/color"
                    >
                      <span
                        className="size-4 rounded-full border border-foreground/20 shadow-xs flex items-center justify-center"
                        style={{ backgroundColor: color }}
                      >
                        {isCopied ? (
                          <Check
                            aria-hidden="true"
                            className="size-2.5 mix-blend-difference text-white stroke-[3px]"
                          />
                        ) : (
                          <Copy
                            aria-hidden="true"
                            className="size-2 opacity-0 group-hover/color:opacity-100 group-focus-visible/color:opacity-100 transition-opacity duration-200 mix-blend-difference text-white"
                          />
                        )}
                      </span>
                    </button>

                    <AnimatePresence>
                      {(isColorHovered || isCopied) && (
                        <motion.div
                          aria-hidden="true"
                          className="absolute bottom-9 sm:bottom-8 left-1/2 -translate-x-1/2 bg-foreground text-background text-[10px] font-mono py-1 px-2 rounded-md shadow-lg pointer-events-none whitespace-nowrap tracking-wider z-20"
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.14 }}
                        >
                          {isCopied ? "Copied!" : upperHex}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copiedColor ? `Copied ${copiedColor.toUpperCase()} to clipboard` : ""}
      </span>
    </div>
  );
}
