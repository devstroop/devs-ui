import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import type { UiSeverity, UiShade, UiSize } from "../../types.js";
import { Button, type ButtonVariant } from "../forms/Button.js";
import { renderIcon } from "../fundamentals/Icon.js";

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
  /** Enables touch swipe and mouse-wheel scrolling between slides. Defaults to `false`. */
  allowScroll?: boolean;
  /** Slide transition duration in milliseconds. Set to `0` to disable animation. Defaults to `300`. */
  animationDuration?: number;
  pagerPosition?: CarouselPagerPosition;
  /** Custom icon (Material Symbols name or ReactNode) for the Previous button. Defaults to `"chevron_left"`. */
  prevIcon?: string | ReactNode;
  /** Custom icon (Material Symbols name or ReactNode) for the Next button. Defaults to `"chevron_right"`. */
  nextIcon?: string | ReactNode;
  /** Optional text label rendered inside the Previous button. */
  prevText?: ReactNode;
  /** Optional text label rendered inside the Next button. */
  nextText?: ReactNode;
  /** Visual variant for the Previous/Next navigation buttons. Defaults to `"outlined"`. */
  buttonVariant?: ButtonVariant;
  /** Semantic severity for the Previous/Next navigation buttons. */
  buttonSeverity?: UiSeverity;
  /** Color shade for the Previous/Next navigation buttons. */
  buttonShade?: UiShade;
  /** Size preset for the Previous/Next navigation buttons. Defaults to `"sm"`. */
  buttonSize?: UiSize;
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
  allowScroll = false,
  animationDuration = 300,
  pagerPosition = "bottom",
  prevIcon = "chevron_left",
  nextIcon = "chevron_right",
  prevText,
  nextText,
  buttonVariant = "outlined",
  buttonSeverity,
  buttonShade,
  buttonSize = "sm",
  "aria-label": ariaLabel = "Carousel",
  prevAriaLabel = "Previous slide",
  nextAriaLabel = "Next slide",
  slideAriaLabelFormat = (index, total) => `${index + 1} of ${total}`,
  pagerButtonAriaLabelFormat = (index) => `Go to slide ${index + 1}`,
  tabIndex = 0,
  className = "",
  style,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  onTouchStart,
  onTouchEnd,
  onTouchCancel,
  onWheel,
  ...rest
}: CarouselProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const [paused, setPaused] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastWheelTsRef = useRef(0);

  const perPage = Number.isFinite(itemsPerPage) ? Math.max(1, Math.floor(itemsPerPage)) : 1;
  const pageCount = Math.ceil(items.length / perPage);
  const isControlled = selectedIndex !== undefined;
  const rawIndex = isControlled ? selectedIndex : internalIndex;
  const safeIdx = pageCount > 0 ? ((rawIndex % pageCount) + pageCount) % pageCount : 0;
  const safeIdxRef = useRef(safeIdx);
  safeIdxRef.current = safeIdx;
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

  // Attach a non-passive native wheel listener when allowScroll is enabled so
  // preventDefault() suppresses simultaneous page scrolling without passive warnings.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !allowScroll || pageCount <= 1) return;
    const handleNativeWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 10) return;
      e.preventDefault();
      const now = Date.now();
      const cooldown = Math.max(200, animationDuration);
      if (now - lastWheelTsRef.current < cooldown) return;
      lastWheelTsRef.current = now;
      setIndex(delta > 0 ? safeIdxRef.current + 1 : safeIdxRef.current - 1);
    };
    el.addEventListener("wheel", handleNativeWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleNativeWheel);
  }, [allowScroll, pageCount, animationDuration, setIndex]);

  if (pageCount === 0) return null;

  const pages = Array.from({ length: pageCount }, (_, p) =>
    items.slice(p * perPage, p * perPage + perPage),
  );

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    onTouchStart?.(e);
    if (!allowScroll || pageCount <= 1 || e.touches.length === 0) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    onTouchEnd?.(e);
    if (!allowScroll || pageCount <= 1 || !touchStartRef.current || e.changedTouches.length === 0) {
      touchStartRef.current = null;
      return;
    }
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      setIndex(dx < 0 ? safeIdx + 1 : safeIdx - 1);
    }
  };

  const handleTouchCancel = (e: ReactTouchEvent<HTMLDivElement>) => {
    touchStartRef.current = null;
    onTouchCancel?.(e);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || pageCount <= 1) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setIndex(safeIdx - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setIndex(safeIdx + 1);
    }
  };

  const showControls = pageCount > 1 && (allowNavigation || showDots);
  const prevIconNode = renderIcon(prevIcon, { size: 14 });
  const nextIconNode = renderIcon(nextIcon, { size: 14 });

  const controls = showControls ? (
    <div className="dx-carousel__controls">
      {allowNavigation ? (
        <Button
          type="button"
          size={buttonSize}
          variant={buttonVariant}
          severity={buttonSeverity}
          shade={buttonShade}
          aria-label={prevAriaLabel}
          onClick={() => setIndex(safeIdx - 1)}
        >
          {prevIconNode}
          {prevText ? <span>{prevText}</span> : null}
        </Button>
      ) : (
        <span aria-hidden="true" />
      )}
      {showDots ? (
        <div className="dx-carousel__dots">
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={pagerButtonAriaLabelFormat(i)}
              aria-current={i === safeIdx ? "true" : undefined}
              onClick={() => setIndex(i)}
              className={`dx-carousel__dot ${i === safeIdx ? "dx-carousel__dot--active" : ""}`.trim()}
            />
          ))}
        </div>
      ) : null}
      {allowNavigation ? (
        <Button
          type="button"
          size={buttonSize}
          variant={buttonVariant}
          severity={buttonSeverity}
          shade={buttonShade}
          aria-label={nextAriaLabel}
          onClick={() => setIndex(safeIdx + 1)}
        >
          {nextText ? <span>{nextText}</span> : null}
          {nextIconNode}
        </Button>
      ) : (
        <span aria-hidden="true" />
      )}
    </div>
  ) : null;

  const slideStyle: CSSProperties | undefined =
    perPage > 1
      ? { display: "grid", gridTemplateColumns: `repeat(${perPage}, minmax(0, 1fr))`, gap: "var(--dx-space-3)" }
      : undefined;

  const trackStyle: CSSProperties = {
    transform: `translate3d(-${safeIdx * 100}%, 0, 0)`,
    transitionDuration: `${Math.max(0, animationDuration)}ms`,
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      className={[
        "dx-carousel",
        `dx-carousel--pager-${pagerPosition}`,
        pagerOverlay ? "dx-carousel--pager-overlay" : "",
        allowScroll ? "dx-carousel--scrollable" : "",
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
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onWheel={onWheel}
      {...rest}
    >
      {pagerPosition === "top" ? controls : null}
      <div className="dx-carousel__viewport">
        <div className="dx-carousel__track" style={trackStyle}>
          {pages.map((pageItems, pageIdx) => {
            const isActive = pageIdx === safeIdx;
            return (
              <div
                key={pageIdx}
                role="group"
                aria-roledescription="slide"
                aria-label={slideAriaLabelFormat(pageIdx, pageCount)}
                aria-hidden={!isActive || undefined}
                inert={!isActive ? true : undefined}
                className="dx-carousel__slide"
                style={slideStyle}
              >
                {perPage > 1
                  ? pageItems.map((item, i) => (
                      <div key={pageIdx * perPage + i} className="dx-carousel__item">
                        {item}
                      </div>
                    ))
                  : pageItems[0]}
              </div>
            );
          })}
        </div>
      </div>
      {pagerPosition === "bottom" ? controls : null}
    </div>
  );
}
