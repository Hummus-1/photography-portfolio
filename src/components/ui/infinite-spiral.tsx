"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import "./infinite-spiral.css";

export interface InfiniteSpiralItem {
  id: string;
  src: string;
  alt: string;
  href?: string;
  title?: string;
  subtitle?: string;
  accentColor?: string;
  secondaryColor?: string;
  dominantColor?: string;
}

export interface InfiniteSpiralProps<
  T extends InfiniteSpiralItem = InfiniteSpiralItem,
> {
  items: T[];
  speed?: number; // cards/sec, default 0.38
  direction?: "up" | "down"; // default "up"
  radius?: number; // helix radius in px, default 185
  cardWidth?: number; // px, default 168
  cardHeight?: number; // px, default 118
  verticalSpacing?: number; // px between adjacent cards, default 64
  perspective?: number; // CSS perspective px, default 1100
  cardsPerTurn?: number; // cards per 360° revolution, default 7
  rotation?: number; // initial Y-angle offset in deg, default 0
  tiltX?: number; // subtle stage pitch in deg, default -6
  pauseOnHover?: boolean; // default true
  paused?: boolean; // external pause toggle (Pause button / plaque hover)
  stepRequest?: { delta: number; id: number } | null; // external Prev/Next stepper
  preserveHoverOnLeave?: boolean; // keep hovered item until clearHoverId changes
  clearHoverId?: number;
  draggable?: boolean; // default true
  onActiveChange?: (item: T, index: number) => void;
  className?: string;
}

const MAX_SLOT_RADIUS = 7;
const DRAG_THRESHOLD_PX = 6;
const TO_RAD = Math.PI / 180;

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener?.("change", callback);
  return () => query.removeEventListener?.("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function InfiniteSpiral<
  T extends InfiniteSpiralItem = InfiniteSpiralItem,
>({
  items,
  speed = 0.38,
  direction = "up",
  radius = 185,
  cardWidth = 168,
  cardHeight = 118,
  verticalSpacing = 64,
  perspective = 1100,
  cardsPerTurn = 7,
  rotation = 0,
  tiltX = -6,
  pauseOnHover = true,
  paused = false,
  stepRequest = null,
  preserveHoverOnLeave = false,
  clearHoverId = 0,
  draggable = true,
  onActiveChange,
  className,
}: InfiniteSpiralProps<T>) {
  const count = items.length;
  // Cap simultaneous slots to item count so duplicate images never coexist in view
  const slotRadius = Math.max(0, Math.min(MAX_SLOT_RADIUS, Math.floor((count - 1) / 2)));
  const slotCount = slotRadius * 2 + 1;

  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const windowCenterRef = useRef(0);
  const isHoveredRef = useRef(false);
  const focusedItemIdxRef = useRef<number | null>(null);
  const hoveredSlotRef = useRef<number | null>(null);
  const hoveredItemIdxRef = useRef<number | null>(null);
  const activeItemIdxRef = useRef<number>(0);
  const isDraggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const effectiveGeomRef = useRef({ radius, verticalSpacing, cardsPerTurn });
  const dragRef = useRef<{
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    moved: boolean;
    engaged: boolean;
  } | null>(null);
  const lastReportedIdxRef = useRef<number>(-1);
  const lastClearHoverIdRef = useRef(clearHoverId);
  const lastStepIdRef = useRef<number | null>(null);
  const wakeRef = useRef<() => void>(() => {});

  const [windowCenter, setWindowCenter] = useState(0);
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const configRef = useRef({
    count,
    slotRadius,
    slotCount,
    speed,
    direction,
    radius,
    cardWidth,
    cardHeight,
    verticalSpacing,
    perspective,
    cardsPerTurn,
    rotation,
    tiltX,
    pauseOnHover,
    paused,
    preserveHoverOnLeave,
    draggable,
    reduced,
  });

  const itemsRef = useRef(items);
  const onActiveChangeRef = useRef(onActiveChange);

  useEffect(() => {
    configRef.current = {
      count,
      slotRadius,
      slotCount,
      speed,
      direction,
      radius,
      cardWidth,
      cardHeight,
      verticalSpacing,
      perspective,
      cardsPerTurn,
      rotation,
      tiltX,
      pauseOnHover,
      paused,
      preserveHoverOnLeave,
      draggable,
      reduced,
    };
    itemsRef.current = items;
    onActiveChangeRef.current = onActiveChange;
    wakeRef.current();
  }, [
    count,
    slotRadius,
    slotCount,
    speed,
    direction,
    radius,
    cardWidth,
    cardHeight,
    verticalSpacing,
    perspective,
    cardsPerTurn,
    rotation,
    tiltX,
    pauseOnHover,
    paused,
    preserveHoverOnLeave,
    draggable,
    reduced,
    items,
    onActiveChange,
  ]);

  // Clear preserved hover when parent wrapper emits a new clearHoverId
  useEffect(() => {
    if (clearHoverId !== lastClearHoverIdRef.current) {
      lastClearHoverIdRef.current = clearHoverId;
      hoveredItemIdxRef.current = null;
      hoveredSlotRef.current = null;
      setHoveredSlot(null);
      wakeRef.current();
    }
  }, [clearHoverId]);

  // Apply external Prev/Next step requests smoothly
  useEffect(() => {
    if (!stepRequest || stepRequest.id === lastStepIdRef.current || count === 0) return;
    lastStepIdRef.current = stepRequest.id;
    hoveredItemIdxRef.current = null;
    hoveredSlotRef.current = null;
    setHoveredSlot(null);
    const base = targetRef.current ?? Math.round(progressRef.current);
    targetRef.current = base + stepRequest.delta;
    wakeRef.current();
  }, [stepRequest, count]);

  const reportActive = useCallback((idx: number) => {
    const list = itemsRef.current;
    if (list.length === 0) return;
    const safeIdx = mod(idx, list.length);
    if (safeIdx !== lastReportedIdxRef.current) {
      lastReportedIdxRef.current = safeIdx;
      activeItemIdxRef.current = safeIdx;
      setActiveItemIdx(safeIdx);
      onActiveChangeRef.current?.(list[safeIdx], safeIdx);
    }
  }, []);

  const slots = useMemo(() => {
    if (count === 0) return [];
    const arr: { slot: number; poolKey: number; item: T; itemIdx: number }[] = [];
    for (let s = windowCenter - slotRadius; s <= windowCenter + slotRadius; s++) {
      const poolKey = mod(s, slotCount);
      const itemIdx = mod(s, count);
      arr.push({
        slot: s,
        poolKey,
        item: items[itemIdx],
        itemIdx,
      });
    }
    return arr;
  }, [windowCenter, slotRadius, slotCount, count, items]);

  // Identify the single active visible slot (for highlight + single tab stop)
  const activeSlot = useMemo(() => {
    if (slots.length === 0) return null;
    if (hoveredSlot !== null && slots.some((s) => s.slot === hoveredSlot)) {
      return hoveredSlot;
    }
    let best = slots[0];
    let bestDist = Infinity;
    for (const s of slots) {
      if (s.itemIdx === activeItemIdx) {
        const dist = Math.abs(s.slot - windowCenter);
        if (dist < bestDist) {
          bestDist = dist;
          best = s;
        }
      }
    }
    return best.slot;
  }, [slots, hoveredSlot, activeItemIdx, windowCenter]);

  const applySlotTransform = useCallback(
    (el: HTMLDivElement, slot: number, progress: number) => {
      const cfg = configRef.current;
      const geom = effectiveGeomRef.current;
      const offset = slot - progress;
      const y = offset * geom.verticalSpacing;
      const angleDeg = offset * (360 / geom.cardsPerTurn) + cfg.rotation;
      const facing = Math.cos(angleDeg * TO_RAD);
      const isHighlighted =
        hoveredSlotRef.current !== null
          ? slot === hoveredSlotRef.current
          : mod(slot, cfg.count) === activeItemIdxRef.current &&
            Math.abs(slot - Math.round(progress)) === 0;
      const baseDepth = ((1 - facing) / 2) * 0.62;
      const depth = isHighlighted ? 0 : Math.max(0.1, baseDepth);
      const zIndex = Math.round((facing + 1) * 50) + (isHighlighted ? 20 : 10);

      el.style.transform = `translate3d(-50%, -50%, 0) translateY(${y.toFixed(2)}px) rotateY(${angleDeg.toFixed(2)}deg) translateZ(${geom.radius}px)`;
      el.style.zIndex = String(zIndex);
      el.style.pointerEvents = facing > 0.05 ? "auto" : "none";
      el.style.setProperty("--spiral-depth", depth.toFixed(3));
    },
    []
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    const scaleEl = scaleRef.current;
    if (!root || !scaleEl || count === 0) return;

    let rafId = 0;
    let lastTime = 0;
    let isVisible = true;

    const updateScale = () => {
      const cfg = configRef.current;
      const rect = root.getBoundingClientRect();
      if (!rect.width) return;

      // Tighten helix on narrow phones using fewer cards per turn + exact non-intersection floor
      // so adjacent 3D cards stay legible without ever cutting through one another's planes.
      const isNarrow = rect.width < 460;
      const effCardsPerTurn = isNarrow
        ? Math.max(3, Math.min(cfg.cardsPerTurn, 5))
        : Math.max(3, cfg.cardsPerTurn);
      const effSpacing = isNarrow
        ? Math.max(
            Math.round(cfg.verticalSpacing * 0.96),
            Math.ceil(cfg.cardHeight * 0.52)
          )
        : cfg.verticalSpacing;
      const desiredRadius = isNarrow
        ? Math.round(cfg.radius * 0.72)
        : cfg.radius;
      const minSafeRadius =
        effSpacing < cfg.cardHeight
          ? Math.ceil(cfg.cardWidth / 2 / Math.tan(Math.PI / effCardsPerTurn)) +
            16
          : 0;
      const effRadius = Math.max(desiredRadius, minSafeRadius);

      effectiveGeomRef.current = {
        radius: effRadius,
        verticalSpacing: effSpacing,
        cardsPerTurn: effCardsPerTurn,
      };

      const naturalSpan =
        2 * Math.hypot(effRadius, cfg.cardWidth / 2) * 1.05 +
        (isNarrow ? 16 : 24);
      const scale = Math.min(
        1,
        (rect.width * (isNarrow ? 0.94 : 0.92)) / naturalSpan
      );
      scaleEl.style.transform = `scale(${scale.toFixed(4)})`;
    };

    const layoutAll = (progress: number) => {
      const cfg = configRef.current;
      const center = windowCenterRef.current;
      for (let s = center - cfg.slotRadius; s <= center + cfg.slotRadius; s++) {
        const poolKey = mod(s, cfg.slotCount);
        const el = slotRefs.current.get(poolKey);
        if (el) applySlotTransform(el, s, progress);
      }
    };

    const syncWindowCenter = (progress: number) => {
      const nextCenter = Math.floor(progress);
      if (nextCenter !== windowCenterRef.current) {
        windowCenterRef.current = nextCenter;
        setWindowCenter(nextCenter);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const cfg = configRef.current;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      let keepRunning = false;

      if (isDraggingRef.current) {
        keepRunning = true;
      } else if (targetRef.current !== null) {
        const diff = targetRef.current - progressRef.current;
        const step = diff * (1 - Math.exp(-dt * 9));
        progressRef.current += step;
        if (Math.abs(diff) < 0.002) {
          progressRef.current = targetRef.current;
          targetRef.current = null;
          velocityRef.current = 0;
        } else {
          keepRunning = true;
        }
      } else {
        const isPaused =
          cfg.reduced ||
          cfg.paused ||
          (cfg.pauseOnHover && isHoveredRef.current) ||
          hoveredItemIdxRef.current !== null ||
          focusedItemIdxRef.current !== null;
        const dirSign = cfg.direction === "up" ? 1 : -1;
        const targetVel = isPaused ? 0 : cfg.speed * dirSign;

        const damping = isPaused ? 5.5 : 3.2;
        velocityRef.current += (targetVel - velocityRef.current) * (1 - Math.exp(-dt * damping));
        progressRef.current += velocityRef.current * dt;

        if (!isPaused || Math.abs(velocityRef.current) > 0.002) {
          keepRunning = true;
        } else {
          velocityRef.current = 0;
        }
      }

      syncWindowCenter(progressRef.current);

      if (hoveredItemIdxRef.current !== null) {
        reportActive(hoveredItemIdxRef.current);
      } else if (focusedItemIdxRef.current !== null) {
        reportActive(focusedItemIdxRef.current);
      } else {
        reportActive(Math.round(progressRef.current));
      }

      layoutAll(progressRef.current);

      if (keepRunning && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;

    const ro = new ResizeObserver(() => {
      updateScale();
      layoutAll(progressRef.current);
    });
    ro.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          wake();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          lastTime = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      } else {
        wake();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    updateScale();
    reportActive(Math.round(progressRef.current));
    layoutAll(progressRef.current);
    wake();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [count, applySlotTransform, reportActive]);

  useLayoutEffect(() => {
    for (let s = windowCenter - slotRadius; s <= windowCenter + slotRadius; s++) {
      const poolKey = mod(s, slotCount);
      const el = slotRefs.current.get(poolKey);
      if (el) applySlotTransform(el, s, progressRef.current);
    }
  }, [windowCenter, slotRadius, slotCount, activeSlot, applySlotTransform]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!configRef.current.draggable || count === 0) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    suppressClickRef.current = false;
    targetRef.current = null;
    dragRef.current = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
      moved: false,
      engaged: e.pointerType === "mouse",
    };

    if (e.pointerType === "mouse") {
      isDraggingRef.current = true;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dxTotal = e.clientX - drag.startX;
    const dyTotal = e.clientY - drag.startY;
    const absX = Math.abs(dxTotal);
    const absY = Math.abs(dyTotal);

    if (!drag.engaged) {
      if (absX > DRAG_THRESHOLD_PX && absX > absY * 1.1) {
        drag.engaged = true;
        drag.startX = e.clientX;
        drag.startY = e.clientY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        isDraggingRef.current = true;
        setDragging(true);
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } else if (absY > DRAG_THRESHOLD_PX) {
        dragRef.current = null;
        return;
      } else {
        return;
      }
    }

    const totalDist = Math.hypot(dxTotal, dyTotal);
    if (!drag.moved && totalDist > DRAG_THRESHOLD_PX) {
      drag.moved = true;
      suppressClickRef.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }

    const now = performance.now();
    const dt = Math.max((now - drag.lastTime) / 1000, 0.008);
    const cfg = configRef.current;
    const geom = effectiveGeomRef.current;

    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;

    // Dominant-axis drag for mouse (supports both horizontal & vertical); horizontal swipe for touch
    let deltaPrimary = 0;
    if (drag.pointerType === "touch") {
      deltaPrimary = -dx / Math.max(cfg.cardWidth * 0.85, 90);
    } else if (Math.abs(dx) > Math.abs(dy)) {
      deltaPrimary = -dx / Math.max(cfg.cardWidth * 0.9, 100);
    } else {
      deltaPrimary = -dy / Math.max(geom.verticalSpacing * 1.3, 60);
    }

    progressRef.current += deltaPrimary;
    const instVel = deltaPrimary / dt;
    velocityRef.current = Math.max(-5.5, Math.min(5.5, instVel * 0.75));

    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastTime = now;

    wakeRef.current();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    dragRef.current = null;
    isDraggingRef.current = false;
    setDragging(false);
    wakeRef.current();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    if (
      e.key === "ArrowUp" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowDown" ||
      e.key === "ArrowLeft"
    ) {
      e.preventDefault();
      hoveredItemIdxRef.current = null;
      hoveredSlotRef.current = null;
      setHoveredSlot(null);
      const base = targetRef.current ?? Math.round(progressRef.current);
      const step = e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 1;
      targetRef.current = base + step;
      wakeRef.current();
    }
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const selectHoveredCard = (slot: number, itemIdx: number) => {
    hoveredSlotRef.current = slot;
    hoveredItemIdxRef.current = itemIdx;
    setHoveredSlot(slot);
    reportActive(itemIdx);
    wakeRef.current();
  };

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      role="region"
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Featured photography spiral"
      data-draggable={draggable}
      data-dragging={dragging}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      onClickCapture={handleClickCapture}
      onMouseEnter={() => {
        isHoveredRef.current = true;
        wakeRef.current();
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        if (!configRef.current.preserveHoverOnLeave) {
          hoveredItemIdxRef.current = null;
          hoveredSlotRef.current = null;
          setHoveredSlot(null);
        }
        wakeRef.current();
      }}
      className={cn("infinite-spiral", className)}
    >
      <div className="infinite-spiral__viewport">
        <div
          ref={scaleRef}
          className="infinite-spiral__scale"
          style={{ perspective: `${perspective}px` }}
        >
          <div
            className="infinite-spiral__stage"
            style={{ transform: `rotateX(${tiltX}deg)` }}
          >
            {slots.map(({ slot, poolKey, item, itemIdx }) => {
              const isActive = slot === activeSlot;
              const isNearFront = Math.abs(slot - windowCenter) <= 2;
              const cardStyle = {
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                "--card-accent": item.accentColor || "var(--primary)",
              } as React.CSSProperties;

              const inner = (
                <div
                  data-protected-image=""
                  className="infinite-spiral__frame"
                  style={
                    item.dominantColor
                      ? { backgroundColor: `${item.dominantColor}24` }
                      : undefined
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={isActive ? item.alt : ""}
                    draggable={false}
                    decoding="async"
                    loading={isNearFront ? "eager" : "lazy"}
                    className="infinite-spiral__img"
                  />
                  <div className="infinite-spiral__veil" aria-hidden="true" />
                  <div className="infinite-spiral__shield" aria-hidden="true" />
                </div>
              );

              return (
                <div
                  key={poolKey}
                  ref={(node) => {
                    if (node) {
                      slotRefs.current.set(poolKey, node);
                      applySlotTransform(node, slot, progressRef.current);
                    } else {
                      slotRefs.current.delete(poolKey);
                    }
                  }}
                  data-active={isActive ? "true" : undefined}
                  style={cardStyle}
                  className="infinite-spiral__slot"
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") selectHoveredCard(slot, itemIdx);
                  }}
                  onMouseEnter={() => selectHoveredCard(slot, itemIdx)}
                >
                  {item.href ? (
                    <Link
                      href={item.href}
                      draggable={false}
                      tabIndex={isActive ? 0 : -1}
                      aria-hidden={isActive ? undefined : true}
                      aria-label={
                        isActive
                          ? item.title
                            ? `${item.title}${item.subtitle ? ` — ${item.subtitle}` : ""}`
                            : item.alt
                          : undefined
                      }
                      onFocus={() => {
                        focusedItemIdxRef.current = itemIdx;
                        reportActive(itemIdx);
                        wakeRef.current();
                      }}
                      onBlur={() => {
                        if (focusedItemIdxRef.current === itemIdx) {
                          focusedItemIdxRef.current = null;
                          wakeRef.current();
                        }
                      }}
                      className="infinite-spiral__card"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className="infinite-spiral__card">{inner}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
