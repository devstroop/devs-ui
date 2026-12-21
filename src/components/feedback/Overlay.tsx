import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { ProgressBarSeverity } from "./ProgressBar.js";
import {
  ProgressBarCircular,
  type ProgressBarCircularSize,
} from "./ProgressBarCircular.js";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface OverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether the overlay is active. */
  isBusy?: boolean;
  /** @deprecated Alias for `isBusy` (backwards compatibility). */
  open?: boolean;
  /** Render nothing (including children) when false (Radzen Visible parity). Defaults to `true`. */
  visible?: boolean;
  /** Optional status text shown below the busy indicator. */
  text?: string;
  /** Custom content rendered inside the overlay body instead of the default spinner/text. */
  template?: ReactNode;
  /** Whether to show the circular busy indicator when no `template` is provided. */
  showBusyIndicator?: boolean;
  /** Semantic color role for the default busy indicator (9 Radzen severities). */
  busyIndicatorStyle?: ProgressBarSeverity;
  /** Named size preset ("xs" | "sm" | "md" | "lg") or diameter in px of the default busy indicator. */
  busyIndicatorSize?: ProgressBarCircularSize | number;
  /** Apply a frosted backdrop blur over the covered content. */
  blur?: boolean;
  /** Render a transparent backdrop instead of the tinted veil. */
  transparent?: boolean;
  /** Inverse alias of `transparent` (Radzen ShowBackdrop parity). Defaults to `true`. */
  showBackdrop?: boolean;
  /** Custom z-index for non-fullscreen overlays (ignored when `fullScreen` is true). */
  zIndex?: number | string;
  /** Cover the full viewport via portal instead of the wrapped container. */
  fullScreen?: boolean;
  /** Close when clicking the overlay surface (or pressing Escape). */
  closeOnClick?: boolean;
  /** @deprecated Alias for `closeOnClick` (backwards compatibility). */
  dismissible?: boolean;
  /** Delay in ms before visually revealing the overlay (interaction is blocked immediately). */
  delay?: number;
  /** Minimum duration in ms to keep a revealed overlay visible once shown. */
  minimumDuration?: number;
  onClose?: () => void;
  /** Target content to cover when used as a scoped container overlay. */
  children?: ReactNode;
}

export function Overlay({
  isBusy,
  open,
  visible = true,
  text,
  template,
  showBusyIndicator = true,
  busyIndicatorStyle = "primary",
  busyIndicatorSize = 36,
  blur = false,
  transparent = false,
  showBackdrop,
  zIndex,
  fullScreen = false,
  closeOnClick,
  dismissible,
  delay = 0,
  minimumDuration = 0,
  onClose,
  className = "",
  style,
  "aria-label": ariaLabel,
  children,
  ...rest
}: OverlayProps) {
  const active = Boolean(visible && (isBusy ?? open ?? false));
  const canClose = closeOnClick ?? dismissible ?? false;
  const isTransparent = showBackdrop !== undefined ? !showBackdrop : transparent;

  const [holding, setHolding] = useState(false);
  const activatedAtRef = useRef<number | null>(active ? Date.now() : null);
  const prevActiveRef = useRef(active);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelledByUserRef = useRef(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scopedSavedFocusRef = useRef<HTMLElement | null>(null);
  const fullScreenSavedFocusRef = useRef<HTMLElement | null>(null);

  const cancelHold = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHolding(false);
  };

  useEffect(() => {
    const wasActive = prevActiveRef.current;
    prevActiveRef.current = active;

    if (active === wasActive) return;

    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (active) {
      cancelledByUserRef.current = false;
      setHolding(false);
      activatedAtRef.current = Date.now();
      return;
    }

    // Active flipped true -> false
    if (cancelledByUserRef.current || minimumDuration <= 0 || activatedAtRef.current === null) {
      cancelledByUserRef.current = false;
      activatedAtRef.current = null;
      setHolding(false);
      return;
    }

    // Radzen RemainingVisibleTime parity: if deactivated before `delay` elapsed,
    // the overlay never became visible so release immediately with zero hold.
    const visibleFor = Date.now() - activatedAtRef.current - Math.max(delay, 0);
    const remaining = visibleFor < 0 ? 0 : minimumDuration - visibleFor;

    if (remaining > 0) {
      setHolding(true);
      holdTimerRef.current = setTimeout(() => {
        holdTimerRef.current = null;
        activatedAtRef.current = null;
        setHolding(false);
      }, remaining);
    } else {
      activatedAtRef.current = null;
      setHolding(false);
    }
  }, [active, delay, minimumDuration]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, []);

  const isScopedContainer = Boolean(children) && !fullScreen;
  const isBlocked = visible && (active || holding);

  // Save and restore focus when a scoped container becomes inert
  useEffect(() => {
    if (!isScopedContainer || typeof document === "undefined") return;
    if (isBlocked) {
      const current = document.activeElement;
      if (current instanceof HTMLElement && contentRef.current?.contains(current)) {
        scopedSavedFocusRef.current = current;
        current.blur();
      }
    } else if (scopedSavedFocusRef.current) {
      const toRestore = scopedSavedFocusRef.current;
      scopedSavedFocusRef.current = null;
      if (toRestore.isConnected) {
        toRestore.focus();
      }
    }
  }, [isScopedContainer, isBlocked]);

  // Fullscreen scroll lock & focus save/restore + background Tab trap
  useEffect(() => {
    if (!fullScreen || typeof document === "undefined") {
      if (fullScreenSavedFocusRef.current) {
        const toRestore = fullScreenSavedFocusRef.current;
        fullScreenSavedFocusRef.current = null;
        if (toRestore.isConnected) {
          toRestore.focus();
        }
      }
      return;
    }
    if (!isBlocked) {
      if (fullScreenSavedFocusRef.current) {
        const toRestore = fullScreenSavedFocusRef.current;
        fullScreenSavedFocusRef.current = null;
        if (toRestore.isConnected) {
          toRestore.focus();
        }
      }
      return;
    }

    const current = document.activeElement;
    if (
      current instanceof HTMLElement &&
      !overlayRef.current?.contains(current) &&
      !fullScreenSavedFocusRef.current
    ) {
      fullScreenSavedFocusRef.current = current;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (overlayRef.current && !overlayRef.current.contains(document.activeElement)) {
      overlayRef.current.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const overlayEl = overlayRef.current;
      if (!overlayEl) {
        e.preventDefault();
        return;
      }
      const focusables = Array.from(
        overlayEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusables.length === 0) {
        e.preventDefault();
        overlayEl.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!overlayEl.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [fullScreen, isBlocked]);

  const dismissOverlay = () => {
    cancelledByUserRef.current = true;
    cancelHold();
    onClose?.();
  };

  useEffect(() => {
    if (!isBlocked || !canClose || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissOverlay();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isBlocked, canClose, onClose]);

  const [delayElapsed, setDelayElapsed] = useState(delay <= 0);

  useEffect(() => {
    if (!isBlocked || delay <= 0) {
      setDelayElapsed(delay <= 0);
      return;
    }
    setDelayElapsed(false);
    const timer = setTimeout(() => setDelayElapsed(true), delay);
    return () => clearTimeout(timer);
  }, [isBlocked, delay]);

  if (!visible) return null;

  const { onClick: restOnClick, ...otherRest } = rest;

  const overlayClasses = [
    "ui-overlay",
    blur ? "ui-overlay--blur" : "",
    isTransparent ? "ui-overlay--transparent" : "",
    canClose ? "ui-overlay--closable" : "",
    fullScreen ? "ui-overlay--fullscreen" : "",
    !isScopedContainer ? className : "",
  ]
    .filter(Boolean)
    .join(" ");

  const timingAndStackStyle: CSSProperties = {};
  if (delay > 0) {
    timingAndStackStyle.animationDelay = `${delay}ms`;
    if (!delayElapsed) timingAndStackStyle.opacity = 0;
  }
  if (zIndex !== undefined && !fullScreen) timingAndStackStyle.zIndex = zIndex;

  const overlayStyle: CSSProperties | undefined = !isScopedContainer
    ? Object.keys(timingAndStackStyle).length > 0
      ? { ...timingAndStackStyle, ...style }
      : style
    : Object.keys(timingAndStackStyle).length > 0
      ? timingAndStackStyle
      : undefined;

  const overlayElement = isBlocked ? (
    <div
      ref={overlayRef}
      {...(!isScopedContainer ? otherRest : undefined)}
      className={overlayClasses}
      role={fullScreen ? "dialog" : !template ? "status" : undefined}
      aria-live={fullScreen || template ? undefined : "polite"}
      aria-modal={fullScreen ? true : undefined}
      aria-label={fullScreen ? (ariaLabel ?? (text || "Loading")) : ariaLabel}
      tabIndex={fullScreen ? -1 : undefined}
      onClick={(e) => {
        if (!isScopedContainer) restOnClick?.(e);
        if (canClose && (!template || e.target === e.currentTarget)) {
          dismissOverlay();
        }
      }}
      style={overlayStyle}
    >
      <div
        className="ui-overlay__body"
        role={fullScreen && !template ? "status" : undefined}
        aria-live={fullScreen && !template ? "polite" : undefined}
        onClick={template ? (e) => e.stopPropagation() : undefined}
      >
        {template ? (
          template
        ) : (
          <>
            {showBusyIndicator ? (
              <ProgressBarCircular
                indeterminate
                showValue={false}
                severity={busyIndicatorStyle}
                size={busyIndicatorSize}
                aria-hidden={text ? true : undefined}
                aria-label={text ? undefined : "Busy"}
              />
            ) : null}
            {text ? <span className="ui-overlay__text">{text}</span> : null}
          </>
        )}
      </div>
    </div>
  ) : null;

  if (fullScreen) {
    return (
      <>
        {children}
        {overlayElement
          ? typeof document !== "undefined" && document.body
            ? createPortal(overlayElement, document.body)
            : overlayElement
          : null}
      </>
    );
  }

  if (children) {
    return (
      <div
        {...rest}
        className={`ui-overlay-container ${isBlocked ? "ui-overlay-container--active" : ""} ${className}`.trim()}
        aria-busy={isBlocked || undefined}
        style={style}
      >
        <div ref={contentRef} className="ui-overlay-content" inert={isBlocked || undefined}>
          {children}
        </div>
        {overlayElement}
      </div>
    );
  }

  return overlayElement;
}
