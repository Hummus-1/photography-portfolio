"use client";

import { cn } from "@/lib/utils";

export interface ViewfinderBracketsProps {
  color: string;
  size?: "sm" | "md";
  mode?: "hover" | "static";
  className?: string;
}

export function ViewfinderBrackets({
  color,
  size = "md",
  mode = "hover",
  className,
}: ViewfinderBracketsProps) {
  if (mode === "static") {
    return (
      <div className={cn("pointer-events-none", className)} aria-hidden="true">
        <span
          className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 transition-colors duration-500 motion-reduce:transition-none"
          style={{ borderColor: color }}
        />
        <span
          className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 transition-colors duration-500 motion-reduce:transition-none"
          style={{ borderColor: color }}
        />
        <span
          className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 transition-colors duration-500 motion-reduce:transition-none"
          style={{ borderColor: color }}
        />
        <span
          className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 transition-colors duration-500 motion-reduce:transition-none"
          style={{ borderColor: color }}
        />
      </div>
    );
  }

  const dim = size === "md" ? "w-4 sm:w-5 h-4 sm:h-5" : "w-3.5 h-3.5";
  const top = size === "md" ? "top-3 sm:top-4" : "top-3";
  const bottom = size === "md" ? "bottom-3 sm:bottom-4" : "bottom-3";
  const left = size === "md" ? "left-3 sm:left-4" : "left-3";
  const right = size === "md" ? "right-3 sm:right-4" : "right-3";
  const base =
    "absolute opacity-0 group-hover:opacity-100 group-hover/img:opacity-100 group-focus-within:opacity-100 group-data-[highlighted=true]:opacity-100 transition-all duration-300 motion-reduce:transition-none motion-reduce:transform-none pointer-events-none z-20";

  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          base,
          dim,
          top,
          left,
          "border-t-2 border-l-2 group-hover:translate-x-1 group-hover:translate-y-1 group-hover/img:translate-x-1 group-hover/img:translate-y-1 group-focus-within:translate-x-1 group-focus-within:translate-y-1 group-data-[highlighted=true]:translate-x-1 group-data-[highlighted=true]:translate-y-1"
        )}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={cn(
          base,
          dim,
          top,
          right,
          "border-t-2 border-r-2 group-hover:-translate-x-1 group-hover:translate-y-1 group-hover/img:-translate-x-1 group-hover/img:translate-y-1 group-focus-within:-translate-x-1 group-focus-within:translate-y-1 group-data-[highlighted=true]:-translate-x-1 group-data-[highlighted=true]:translate-y-1"
        )}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={cn(
          base,
          dim,
          bottom,
          left,
          "border-b-2 border-l-2 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover/img:translate-x-1 group-hover/img:-translate-y-1 group-focus-within:translate-x-1 group-focus-within:-translate-y-1 group-data-[highlighted=true]:translate-x-1 group-data-[highlighted=true]:-translate-y-1"
        )}
        style={{ borderColor: color }}
      />
      <span
        aria-hidden="true"
        className={cn(
          base,
          dim,
          bottom,
          right,
          "border-b-2 border-r-2 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover/img:-translate-x-1 group-hover/img:-translate-y-1 group-focus-within:-translate-x-1 group-focus-within:-translate-y-1 group-data-[highlighted=true]:-translate-x-1 group-data-[highlighted=true]:-translate-y-1"
        )}
        style={{ borderColor: color }}
      />
    </>
  );
}
