import { useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "../fundamentals/Icons.js";

export type CarouselPagerPosition = "bottom" | "top";

export interface CarouselProps extends HTMLAttributes<HTMLDivElement> {
  items: ReactNode[];
  showDots?: boolean;
  selectedIndex?: number;
  defaultIndex?: number;
  onSelectedIndexChange?: (index: number) => void;
  auto?: boolean;
  interval?: number;
  pagerPosition?: CarouselPagerPosition;
}

export function Carousel({
  items,
  showDots = true,
  selectedIndex,
  defaultIndex = 0,
  onSelectedIndexChange,
  auto = false,
  interval = 4000,
  pagerPosition = "bottom",
  "aria-label": ariaLabel = "Carousel",
  className = "",
  style,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: CarouselProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const [paused, setPaused] = useState(false);

  const isControlled = selectedIndex !== undefined;
  const rawIndex = isControlled ? selectedIndex : internalIndex;
  const count = items.length;
  const safeIdx = count > 0 ? ((rawIndex % count) + count) % count : 0;
  const onSelectedIndexChangeRef = useRef(onSelectedIndexChange);
  onSelectedIndexChangeRef.current = onSelectedIndexChange;

  const setIndex = useCallback(
    (next: number) => {
      if (count === 0) return;
      const normalized = ((next % count) + count) % count;
      if (!isControlled) setInternalIndex(normalized);
      onSelectedIndexChangeRef.current?.(normalized);
    },
    [count, isControlled],
  );

  useEffect(() => {
    if (!auto || paused || count <= 1 || interval <= 0) return;
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setIndex(safeIdx + 1);
    }, interval);
    return () => clearInterval(timer);
  }, [auto, paused, count, interval, safeIdx, setIndex]);

  if (count === 0) return null;

  const controls =
    count > 1 ? (
      <div className="ui-carousel__controls">
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          aria-label="Previous slide"
          onClick={() => setIndex(safeIdx - 1)}
        >
          <ChevronLeft size={14} />
        </button>
        {showDots ? (
          <div className="ui-carousel__dots">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === safeIdx ? "true" : undefined}
                onClick={() => setIndex(i)}
                className={`ui-carousel__dot ${i === safeIdx ? "ui-carousel__dot--active" : ""}`.trim()}
              />
            ))}
          </div>
        ) : null}
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          aria-label="Next slide"
          onClick={() => setIndex(safeIdx + 1)}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    ) : null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={`ui-carousel ui-carousel--pager-${pagerPosition} ${className}`.trim()}
      style={style}
      onMouseEnter={(e) => {
        setPaused(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setPaused(false);
        onMouseLeave?.(e);
      }}
      onFocus={(e) => {
        setPaused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
        onBlur?.(e);
      }}
      {...rest}
    >
      {pagerPosition === "top" ? controls : null}
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={`${safeIdx + 1} of ${count}`}
        className="ui-carousel__slide"
      >
        {items[safeIdx]}
      </div>
      {pagerPosition === "bottom" ? controls : null}
    </div>
  );
}
