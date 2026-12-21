import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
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
  /** Preferred side relative to the trigger. */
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
  /** Hide tooltip when any click occurs anywhere in the document (Radzen CloseTooltipOnDocumentClick parity). */
  closeOnDocumentClick?: boolean;
  /** Disable tooltip display completely. */
  disabled?: boolean;
  /** Controlled visibility override. */
  visible?: boolean;
  /** Called when the tooltip requests visibility change (e.g. Escape, click, or document click). */
  onVisibleChange?: (visible: boolean) => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface AnchorRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
}

function computeTooltipCoords(
  rect: AnchorRect,
  preferredSide: TooltipPosition,
  tipW: number,
  tipH: number,
): { top: number; left: number; resolvedSide: TooltipPosition } {
  const gap = 8;
  const margin = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let resolvedSide = preferredSide;
  if (
    preferredSide === "top" &&
    tipH > 0 &&
    rect.top - gap - tipH < margin &&
    rect.bottom + gap + tipH <= vh - margin
  ) {
    resolvedSide = "bottom";
  } else if (
    preferredSide === "bottom" &&
    tipH > 0 &&
    rect.bottom + gap + tipH > vh - margin &&
    rect.top - gap - tipH >= margin
  ) {
    resolvedSide = "top";
  } else if (
    preferredSide === "left" &&
    tipW > 0 &&
    rect.left - gap - tipW < margin &&
    rect.right + gap + tipW <= vw - margin
  ) {
    resolvedSide = "right";
  } else if (
    preferredSide === "right" &&
    tipW > 0 &&
    rect.right + gap + tipW > vw - margin &&
    rect.left - gap - tipW >= margin
  ) {
    resolvedSide = "left";
  }

  let top = 0;
  let left = 0;
  switch (resolvedSide) {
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

  if (resolvedSide === "top" || resolvedSide === "bottom") {
    left = Math.min(Math.max(left, margin + tipW / 2), vw - margin - tipW / 2);
  } else {
    top = Math.min(Math.max(top, margin + tipH / 2), vh - margin - tipH / 2);
  }

  return { top, left, resolvedSide };
}

export function Tooltip({
  text,
  content,
  position,
  placement,
  tone = "default",
  delay = 0,
  duration = null,
  closeOnClick = false,
  closeOnDocumentClick = false,
  disabled = false,
  visible: controlledVisible,
  onVisibleChange,
  className = "",
  style,
  children,
}: TooltipProps) {
  const [uncontrolledVisible, setUncontrolledVisible] = useState(false);
  const [posState, setPosState] = useState<{
    top: number;
    left: number;
    resolvedSide: TooltipPosition;
  } | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const delayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const durationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = useId();

  const side: TooltipPosition = position ?? placement ?? "top";
  const body = content ?? text;
  const isVisible = disabled ? false : (controlledVisible ?? uncontrolledVisible);
  const isVisibleRef = useRef(isVisible);
  isVisibleRef.current = isVisible;

  const clearTimers = useCallback(() => {
    if (delayTimer.current) {
      clearTimeout(delayTimer.current);
      delayTimer.current = null;
    }
    if (durationTimer.current) {
      clearTimeout(durationTimer.current);
      durationTimer.current = null;
    }
  }, []);

  const show = () => {
    if (disabled) return;
    clearTimers();
    const openNow = () => {
      if (controlledVisible === undefined) {
        setUncontrolledVisible(true);
      }
      if (!isVisibleRef.current) {
        onVisibleChange?.(true);
      }
      if (duration && duration > 0) {
        durationTimer.current = setTimeout(() => {
          if (controlledVisible === undefined) {
            setUncontrolledVisible(false);
          }
          if (isVisibleRef.current) {
            onVisibleChange?.(false);
          }
        }, duration);
      }
    };
    if (delay > 0) {
      delayTimer.current = setTimeout(openNow, delay);
    } else {
      openNow();
    }
  };

  const hide = useCallback(() => {
    clearTimers();
    if (controlledVisible === undefined) {
      setUncontrolledVisible(false);
    }
    if (isVisible) {
      onVisibleChange?.(false);
    }
  }, [clearTimers, controlledVisible, isVisible, onVisibleChange]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    if (disabled) {
      clearTimers();
      setUncontrolledVisible(false);
    }
  }, [disabled, clearTimers]);

  useIsomorphicLayoutEffect(() => {
    if (!isVisible || !body || typeof window === "undefined") {
      setPosState(null);
      return;
    }
    const updatePosition = () => {
      const el = triggerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const tip = tooltipRef.current;
      const tipW = tip?.offsetWidth ?? 0;
      const tipH = tip?.offsetHeight ?? 0;
      setPosState(computeTooltipCoords(rect, side, tipW, tipH));
    };
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isVisible, body, side]);

  useEffect(() => {
    if (!isVisible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isVisible, hide]);

  useEffect(() => {
    if (!isVisible || !closeOnDocumentClick || typeof document === "undefined") return;
    const onDocClick = (e: MouseEvent) => {
      if (!closeOnClick && triggerRef.current?.contains(e.target as Node)) return;
      hide();
    };
    const timer = setTimeout(() => {
      document.addEventListener("click", onDocClick);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onDocClick);
    };
  }, [isVisible, closeOnDocumentClick, closeOnClick, hide]);

  const activeSide = posState?.resolvedSide ?? side;
  const toneClass = tone === "default" ? "" : `ui-tooltip--${tone}`;
  const describedBy = isVisible && body ? tooltipId : undefined;
  const triggerNode = isValidElement(children)
    ? (() => {
        const childEl = children as ReactElement<Record<string, unknown>>;
        const existing =
          typeof childEl.props["aria-describedby"] === "string"
            ? childEl.props["aria-describedby"]
            : undefined;
        const merged = [existing, describedBy].filter(Boolean).join(" ") || undefined;
        return cloneElement(childEl, { "aria-describedby": merged });
      })()
    : children;

  const tooltipEl =
    isVisible && body ? (
      <span
        id={tooltipId}
        role="tooltip"
        ref={tooltipRef}
        className={`ui-tooltip ui-tooltip--${activeSide} ${toneClass} ${className}`.trim()}
        style={
          posState
            ? { top: posState.top, left: posState.left, ...style }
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

/* ── Programmatic TooltipProvider & useTooltip (Radzen TooltipService parity) ── */

export type TooltipTarget = HTMLElement | { clientX: number; clientY: number };

export interface TooltipOpenOptions {
  position?: TooltipPosition;
  placement?: TooltipPosition;
  tone?: TooltipTone;
  delay?: number;
  duration?: number | null;
  closeOnDocumentClick?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface TooltipContextValue {
  open: (target: TooltipTarget, content: ReactNode, options?: TooltipOpenOptions) => void;
  close: () => void;
  isOpen: boolean;
}

interface ActiveProgrammaticTooltip {
  target: TooltipTarget;
  content: ReactNode;
  options: TooltipOpenOptions;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

export interface TooltipProviderProps {
  children: ReactNode;
}

function getTargetRect(target: TooltipTarget): AnchorRect {
  if ("getBoundingClientRect" in target) {
    return target.getBoundingClientRect();
  }
  return {
    top: target.clientY,
    bottom: target.clientY,
    left: target.clientX,
    right: target.clientX,
    width: 0,
    height: 0,
  };
}

export function TooltipProvider({ children }: TooltipProviderProps) {
  const [active, setActive] = useState<ActiveProgrammaticTooltip | null>(null);
  const [posState, setPosState] = useState<{
    top: number;
    left: number;
    resolvedSide: TooltipPosition;
  } | null>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const delayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const durationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = useId();

  const clearTimers = useCallback(() => {
    if (delayTimer.current) {
      clearTimeout(delayTimer.current);
      delayTimer.current = null;
    }
    if (durationTimer.current) {
      clearTimeout(durationTimer.current);
      durationTimer.current = null;
    }
  }, []);

  const close = useCallback(() => {
    clearTimers();
    setActive(null);
  }, [clearTimers]);

  const open = useCallback(
    (target: TooltipTarget, content: ReactNode, options: TooltipOpenOptions = {}) => {
      clearTimers();
      const showNow = () => {
        setActive({ target, content, options });
        if (options.duration && options.duration > 0) {
          durationTimer.current = setTimeout(() => setActive(null), options.duration);
        }
      };
      if (options.delay && options.delay > 0) {
        delayTimer.current = setTimeout(showNow, options.delay);
      } else {
        showNow();
      }
    },
    [clearTimers],
  );

  useEffect(() => () => clearTimers(), [clearTimers]);

  const preferredSide: TooltipPosition =
    active?.options.position ?? active?.options.placement ?? "top";

  useIsomorphicLayoutEffect(() => {
    if (!active || typeof window === "undefined") {
      setPosState(null);
      return;
    }
    const updatePosition = () => {
      const rect = getTargetRect(active.target);
      const tip = tooltipRef.current;
      const tipW = tip?.offsetWidth ?? 0;
      const tipH = tip?.offsetHeight ?? 0;
      setPosState(computeTooltipCoords(rect, preferredSide, tipW, tipH));
    };
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [active, preferredSide]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, close]);

  useEffect(() => {
    if (!active || !active.options.closeOnDocumentClick || typeof document === "undefined") {
      return;
    }
    const onDocClick = () => close();
    const timer = setTimeout(() => {
      document.addEventListener("click", onDocClick);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onDocClick);
    };
  }, [active, close]);

  const value = useMemo<TooltipContextValue>(
    () => ({ open, close, isOpen: Boolean(active) }),
    [open, close, active],
  );

  const activeSide = posState?.resolvedSide ?? preferredSide;
  const tone = active?.options.tone ?? "default";
  const toneClass = tone === "default" ? "" : `ui-tooltip--${tone}`;

  const tooltipEl = active ? (
    <span
      id={tooltipId}
      role="tooltip"
      ref={tooltipRef}
      className={`ui-tooltip ui-tooltip--${activeSide} ${toneClass} ${active.options.className ?? ""}`.trim()}
      style={
        posState
          ? { top: posState.top, left: posState.left, ...active.options.style }
          : { top: -9999, left: -9999, visibility: "hidden", ...active.options.style }
      }
    >
      {active.content}
    </span>
  ) : null;

  return (
    <TooltipContext.Provider value={value}>
      {children}
      {tooltipEl && typeof document !== "undefined" && document.body
        ? createPortal(tooltipEl, document.body)
        : null}
    </TooltipContext.Provider>
  );
}

export function useTooltip(): TooltipContextValue {
  const ctx = useContext(TooltipContext);
  if (!ctx) {
    throw new Error("useTooltip must be used within a <TooltipProvider>");
  }
  return ctx;
}
