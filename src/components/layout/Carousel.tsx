import { useCallback, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type CarouselPagerPosition = "bottom" | "top";

export interface CarouselProps extends HTMLAttributes<HTMLDivElement> {
  items: ReactNode[];
  /** Number of items rendered per page (default `1`). When `> 1`, index props operate on page indices. */
  itemsPerPage?: number;
  allowNavigation?: boolean;
  showDots?: boolean;
  pagerOverlay?: boolean;
  /** Controlled active page index (equals item index when `itemsPerPage === 1`). */
  selectedIndex?: number;
  /** Initial uncontrolled page index (equals item index when `itemsPerPage === 1`). */
  defaultIndex?: number;
  /** Called with the new active page index when navigation occurs. */
  onSelectedIndexChange?: (index: number) => void;
  auto?: boolean;
  interval?: number;
  pagerPosition?: CarouselPagerPosition;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
  slideAriaLabelFormat?: (index: number, total: number) => string;
  pagerButtonAriaLabelFormat?: (index: number) => string;
}

export function Carousel({
  items,
  itemsPerPage = 1,
  allowNavigation = true,
  showDots = true,
  pagerOverlay = false,
  selectedIndex,
  defaultIndex = 0,
  onSelectedIndexChange,
  auto = false,
  interval = 4000,
  pagerPosition = "bottom",
  "aria-label": ariaLabel = "Carousel",
  prevAriaLabel = "Previous slide",
  nextAriaLabel = "Next slide",
  slideAriaLabelFormat = (index, total) => `${index + 1} of ${total}`,
  pagerButtonAriaLabelFormat = (index) => `Go to slide ${index + 1}`,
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

  const perPage = Number.isFinite(itemsPerPage) ? Math.max(1, Math.floor(itemsPerPage)) : 1;
  const pageCount = Math.ceil(items.length / perPage);
  const isControlled = selectedIndex !== undefined;
  const rawIndex = isControlled ? selectedIndex : internalIndex;
  const safeIdx = pageCount > 0 ? ((rawIndex % pageCount) + pageCount) % pageCount : 0;
  const onSelectedIndexChangeRef = useRef(onSelectedIndexChange);
  onSelectedIndexChangeRef.current = onSelectedIndexChange;

  const setIndex = useCallback(
    (next: number) => {
      if (pageCount === 0) return;
      const normalized = ((next % pageCount) + pageCount) % pageCount;
      if (!isControlled) setInternalIndex(normalized);
      onSelectedIndexChangeRef.current?.(normalized);
    },
    [pageCount, isControlled],
  );

  useEffect(() => {
    if (!auto || paused || pageCount <= 1 || interval <= 0) return;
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
  }, [auto, paused, pageCount, interval, safeIdx, setIndex]);

  if (pageCount === 0) return null;

  const visibleItems = items.slice(safeIdx * perPage, safeIdx * perPage + perPage);
  const showControls = pageCount > 1 && (allowNavigation || showDots);

  const controls = showControls ? (
    <div className="ui-carousel__controls">
      {allowNavigation ? (
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          aria-label={prevAriaLabel}
          onClick={() => setIndex(safeIdx - 1)}
        >
          <Icon name="chevron_left" size={14} />
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
      {showDots ? (
        <div className="ui-carousel__dots">
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={pagerButtonAriaLabelFormat(i)}
              aria-current={i === safeIdx ? "true" : undefined}
              onClick={() => setIndex(i)}
              className={`ui-carousel__dot ${i === safeIdx ? "ui-carousel__dot--active" : ""}`.trim()}
            />
          ))}
        </div>
      ) : null}
      {allowNavigation ? (
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          aria-label={nextAriaLabel}
          onClick={() => setIndex(safeIdx + 1)}
        >
          <Icon name="chevron_right" size={14} />
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
    </div>
  ) : null;

  const slideStyle: CSSProperties | undefined =
    perPage > 1
      ? { display: "grid", gridTemplateColumns: `repeat(${perPage}, minmax(0, 1fr))`, gap: "var(--ui-space-3)" }
      : undefined;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={[
        "ui-carousel",
        `ui-carousel--pager-${pagerPosition}`,
        pagerOverlay ? "ui-carousel--pager-overlay" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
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
        aria-label={slideAriaLabelFormat(safeIdx, pageCount)}
        className="ui-carousel__slide"
        style={slideStyle}
      >
        {perPage > 1
          ? visibleItems.map((item, i) => (
              <div key={safeIdx * perPage + i} className="ui-carousel__item">
                {item}
              </div>
            ))
          : visibleItems[0]}
      </div>
      {pagerPosition === "bottom" ? controls : null}
    </div>
  );
}
