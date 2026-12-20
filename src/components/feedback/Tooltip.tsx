import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export type TooltipPosition = "top" | "bottom" | "left" | "right";
export type TooltipTone = "default" | "info" | "ok" | "warn" | "err";

export interface TooltipProps {
  /** Plain text tooltip content. */
  text?: string;
  /** Rich ReactNode tooltip content (takes precedence over `text`). */
  content?: ReactNode;
  /** Preferred side relative to the trigger (Radzen-aligned). */
  position?: TooltipPosition;
  /** Alias for `position`. */
  placement?: TooltipPosition;
  /** Semantic color tone. */
  tone?: TooltipTone;
  /** Delay in ms before showing on hover/focus. */
  delay?: number;
  /** Optional auto-hide duration in ms once shown. */
  duration?: number | null;
  /** Hide tooltip when the trigger is clicked. */
  closeOnClick?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Tooltip({
  text,
  content,
  position,
  placement,
  tone = "default",
  delay = 0,
  duration = null,
  closeOnClick = false,
  className = "",
  style,
  children,
}: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const delayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const durationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = useId();

  const side: TooltipPosition = position ?? placement ?? "top";
  const body = content ?? text;

  const clearTimers = () => {
    if (delayTimer.current) {
      clearTimeout(delayTimer.current);
      delayTimer.current = null;
    }
    if (durationTimer.current) {
      clearTimeout(durationTimer.current);
      durationTimer.current = null;
    }
  };

  const show = () => {
    clearTimers();
    const openNow = () => {
      setVisible(true);
      if (duration && duration > 0) {
        durationTimer.current = setTimeout(() => setVisible(false), duration);
      }
    };
    if (delay > 0) {
      delayTimer.current = setTimeout(openNow, delay);
    } else {
      openNow();
    }
  };

  const hide = () => {
    clearTimers();
    setVisible(false);
  };

  useEffect(() => () => clearTimers(), []);

  useIsomorphicLayoutEffect(() => {
    if (!visible || !body || typeof window === "undefined") {
      setCoords(null);
      return;
    }
    const updatePosition = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const gap = 8;
      const margin = 8;
      const tip = tooltipRef.current;
      const tipW = tip?.offsetWidth ?? 0;
      const tipH = tip?.offsetHeight ?? 0;
      let top = 0;
      let left = 0;
      switch (side) {
        case "top":
          top = rect.top - gap;
          left = rect.left + rect.width / 2;
          break;
        case "bottom":
          top = rect.bottom + gap;
          left = rect.left + rect.width / 2;
          break;
        case "left":
          top = rect.top + rect.height / 2;
          left = rect.left - gap;
          break;
        case "right":
          top = rect.top + rect.height / 2;
          left = rect.right + gap;
          break;
      }
      if (side === "top" || side === "bottom") {
        left = Math.min(Math.max(left, margin + tipW / 2), window.innerWidth - margin - tipW / 2);
      } else {
        top = Math.min(Math.max(top, margin + tipH / 2), window.innerHeight - margin - tipH / 2);
      }
      setCoords({ top, left });
    };
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [visible, body, side]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  const toneClass = tone === "default" ? "" : `ui-tooltip--${tone}`;
  const describedBy = visible && body ? tooltipId : undefined;
  const triggerNode = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        "aria-describedby": describedBy,
      })
    : children;

  const tooltipEl =
    visible && body ? (
      <span
        id={tooltipId}
        role="tooltip"
        ref={tooltipRef}
        className={`ui-tooltip ui-tooltip--${side} ${toneClass} ${className}`.trim()}
        style={
          coords
            ? { top: coords.top, left: coords.left, ...style }
            : { top: -9999, left: -9999, visibility: "hidden", ...style }
        }
      >
        {body}
      </span>
    ) : null;

  return (
    <span
      ref={triggerRef}
      className="ui-tooltip-wrap"
      aria-describedby={!isValidElement(children) ? describedBy : undefined}
      onMouseEnter={() => {
        hoveredRef.current = true;
        show();
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        if (!focusedRef.current) hide();
      }}
      onFocus={() => {
        focusedRef.current = true;
        show();
      }}
      onBlur={() => {
        focusedRef.current = false;
        if (!hoveredRef.current) hide();
      }}
      onClick={closeOnClick ? hide : undefined}
    >
      {triggerNode}
      {tooltipEl && typeof document !== "undefined" && document.body
        ? createPortal(tooltipEl, document.body)
        : null}
    </span>
  );
}
