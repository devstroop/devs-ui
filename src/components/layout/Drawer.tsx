import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export type DrawerSide = "left" | "right" | "top" | "bottom";

export interface DrawerSizeRect {
  width: number;
  height: number;
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: DrawerSide;
  width?: number | string;
  height?: number | string;
  showTitle?: boolean;
  showClose?: boolean;
  showMask?: boolean;
  dismissible?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  canClose?: () => boolean | Promise<boolean>;
  autoFocusFirstElement?: boolean;
  resizable?: boolean;
  minWidth?: number;
  minHeight?: number;
  onResize?: (size: DrawerSizeRect) => void;
  resizeBarAriaLabel?: string;
  resizeBarTitle?: string;
  closeAriaLabel?: string;
  ariaLabel?: string;
  /** When false, the drawer is inert (no Escape/Tab handling, no backdrop dismiss). Used when a modal is stacked above it. */
  active?: boolean;
  footer?: ReactNode;
  wrapperClassName?: string;
  contentClassName?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

function toDimension(value: number | string, viewportUnit: "vw" | "vh"): string {
  if (typeof value === "number") return `min(${value}px, 100${viewportUnit})`;
  return value;
}

function dimensionToPx(value: number | string, limit: number, fallback: number): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const match = value.trim().match(/^(-?\d*\.?\d+)\s*(px|vw|vh|%)$/i);
    if (match) {
      const num = Number.parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      if (Number.isFinite(num)) {
        if (unit === "px") return num;
        if (unit === "vw" || unit === "vh" || unit === "%") return (num / 100) * limit;
      }
    }
  }
  return fallback;
}

export function Drawer({
  open,
  onClose,
  title,
  side = "right",
  width = 380,
  height = 320,
  showTitle = true,
  showClose = true,
  showMask = true,
  dismissible = true,
  closeOnOverlayClick,
  closeOnEsc,
  canClose,
  autoFocusFirstElement = true,
  resizable = false,
  minWidth = 240,
  minHeight = 160,
  onResize,
  resizeBarAriaLabel = "Resize drawer",
  resizeBarTitle,
  closeAriaLabel = "Close drawer",
  ariaLabel,
  active = true,
  footer,
  wrapperClassName = "",
  contentClassName = "",
  className = "",
  style,
  children,
}: DrawerProps) {
  const titleId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const canCloseRef = useRef(canClose);
  canCloseRef.current = canClose;
  const closingRef = useRef(false);
  const heldFocusRef = useRef(false);
  const prevActiveRef = useRef(active);

  const isHorizontalDrawer = side === "top" || side === "bottom";

  const [resizedPx, setResizedPx] = useState<number | null>(null);
  const [resizing, setResizing] = useState(false);
  const resizeStartRef = useRef<{ clientPos: number; startPx: number } | null>(null);

  const allowOverlayClose = closeOnOverlayClick ?? dismissible;
  const allowEscClose = closeOnEsc ?? dismissible;
  const allowCloseButton = dismissible;

  const attemptClose = useCallback(async () => {
    if (closingRef.current) return;
    const guard = canCloseRef.current;
    if (guard) {
      closingRef.current = true;
      try {
        const allowed = await guard();
        if (!allowed) return;
      } catch {
        return;
      } finally {
        closingRef.current = false;
      }
    }
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (!open) {
      setResizedPx(null);
      setResizing(false);
      resizeStartRef.current = null;
      closingRef.current = false;
    }
  }, [open]);

  // Reset resize dimension when side axis changes
  useEffect(() => {
    setResizedPx(null);
  }, [side]);

  useEffect(() => {
    if (!open) return;
    heldFocusRef.current = false;
    const previouslyFocused =
      typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null;
    const container = drawerRef.current;
    if (container && active) {
      if (autoFocusFirstElement) {
        const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        (focusables[0] ?? container).focus();
      } else {
        container.focus();
      }
      heldFocusRef.current = true;
    }

    return () => {
      if (heldFocusRef.current && previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
      heldFocusRef.current = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      prevActiveRef.current = active;
      return;
    }
    if (active && !prevActiveRef.current) {
      const container = drawerRef.current;
      if (container) {
        if (autoFocusFirstElement) {
          const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
          (focusables[0] ?? container).focus();
        } else {
          container.focus();
        }
        heldFocusRef.current = true;
      }
    }
    prevActiveRef.current = active;
  }, [open, active, autoFocusFirstElement]);

  useEffect(() => {
    if (!open || !active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (allowEscClose) void attemptClose();
        return;
      }
      if (e.key === "Tab" && showMask && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          e.preventDefault();
          drawerRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement;
        if (e.shiftKey) {
          if (current === first || !drawerRef.current.contains(current)) {
            e.preventDefault();
            last.focus();
          }
        } else if (current === last || !drawerRef.current.contains(current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [open, active, allowEscClose, showMask, attemptClose]);

  const applyResize = useCallback(
    (nextPx: number) => {
      const viewportLimit =
        typeof window !== "undefined"
          ? isHorizontalDrawer
            ? window.innerHeight || 1200
            : window.innerWidth || 1600
          : 1600;
      const minLimit = isHorizontalDrawer ? minHeight : minWidth;
      const clamped = Math.round(Math.min(viewportLimit, Math.max(minLimit, nextPx)));
      setResizedPx(clamped);
      const rect = drawerRef.current?.getBoundingClientRect();
      onResize?.({
        width: isHorizontalDrawer ? Math.round(rect?.width ?? viewportLimit) : clamped,
        height: isHorizontalDrawer ? clamped : Math.round(rect?.height ?? viewportLimit),
      });
    },
    [isHorizontalDrawer, minHeight, minWidth, onResize],
  );

  const handleResizePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizable || e.button !== 0 || !drawerRef.current) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore in synthetic environments
    }
    const rect = drawerRef.current.getBoundingClientRect();
    const pointerLimit = isHorizontalDrawer
      ? window?.innerHeight || 1200
      : window?.innerWidth || 1600;
    const fallbackPx = isHorizontalDrawer
      ? dimensionToPx(height, pointerLimit, 320)
      : dimensionToPx(width, pointerLimit, 380);
    const startPx = resizedPx ?? ((isHorizontalDrawer ? rect.height : rect.width) || fallbackPx);
    setResizing(true);
    resizeStartRef.current = {
      clientPos: isHorizontalDrawer ? e.clientY : e.clientX,
      startPx,
    };
  };

  const handleResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizing || !resizeStartRef.current) return;
    const currentPos = isHorizontalDrawer ? e.clientY : e.clientX;
    const delta = currentPos - resizeStartRef.current.clientPos;
    const signedDelta = side === "right" || side === "bottom" ? -delta : delta;
    applyResize(resizeStartRef.current.startPx + signedDelta);
  };

  const handleResizePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizing) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    setResizing(false);
    resizeStartRef.current = null;
  };

  const handleResizeKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!resizable) return;
    const step = e.shiftKey ? 40 : 16;
    const keyLimit = isHorizontalDrawer
      ? window?.innerHeight || 1200
      : window?.innerWidth || 1600;
    const fallbackPx = isHorizontalDrawer
      ? dimensionToPx(height, keyLimit, 320)
      : dimensionToPx(width, keyLimit, 380);
    const rect = drawerRef.current?.getBoundingClientRect();
    const currentPx = resizedPx ?? ((isHorizontalDrawer ? rect?.height : rect?.width) || fallbackPx);

    if (!isHorizontalDrawer && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      const grow = side === "right" ? e.key === "ArrowLeft" : e.key === "ArrowRight";
      applyResize(currentPx + (grow ? step : -step));
    } else if (isHorizontalDrawer && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      const grow = side === "bottom" ? e.key === "ArrowUp" : e.key === "ArrowDown";
      applyResize(currentPx + (grow ? step : -step));
    }
  };

  if (!open) return null;

  const viewportLimit =
    typeof window !== "undefined"
      ? isHorizontalDrawer
        ? window.innerHeight || 1200
        : window.innerWidth || 1600
      : 1600;
  const minLimit = isHorizontalDrawer ? minHeight : minWidth;
  const fallbackDimensionPx = isHorizontalDrawer
    ? dimensionToPx(height, viewportLimit, 320)
    : dimensionToPx(width, viewportLimit, 380);
  const currentDimensionPx = Math.round(
    Math.min(viewportLimit, Math.max(minLimit, resizedPx ?? fallbackDimensionPx)),
  );

  const dimensionStyle: CSSProperties = isHorizontalDrawer
    ? { height: resizedPx !== null ? `${resizedPx}px` : toDimension(height, "vh") }
    : { width: resizedPx !== null ? `${resizedPx}px` : toDimension(width, "vw") };

  const hasVisibleTitle = showTitle && title !== undefined && title !== null && title !== "";
  const renderHeader = showTitle || showClose;

  const backdropClasses = [
    "ui-drawer-backdrop",
    `ui-drawer-backdrop--${side}`,
    !showMask ? "ui-drawer-backdrop--no-mask" : "",
    wrapperClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const drawerClasses = [
    "ui-drawer",
    `ui-drawer--${side}`,
    resizable ? "ui-drawer--resizable" : "",
    resizing ? "ui-drawer--resizing" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <div
      className={backdropClasses}
      onMouseDown={(e) => {
        if (showMask && allowOverlayClose && active && e.target === e.currentTarget) {
          void attemptClose();
        }
      }}
    >
      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal={showMask ? "true" : undefined}
        aria-labelledby={hasVisibleTitle ? titleId : undefined}
        aria-label={!hasVisibleTitle ? (ariaLabel ?? (typeof title === "string" ? title : "Drawer")) : undefined}
        className={drawerClasses}
        style={{ ...dimensionStyle, ...style }}
      >
        {resizable ? (
          <div
            role="separator"
            tabIndex={0}
            aria-orientation={isHorizontalDrawer ? "horizontal" : "vertical"}
            aria-label={resizeBarAriaLabel}
            title={resizeBarTitle}
            aria-valuemin={minLimit}
            aria-valuemax={viewportLimit}
            aria-valuenow={currentDimensionPx}
            className={`ui-drawer__resize-bar ui-drawer__resize-bar--${side}`}
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            onPointerCancel={handleResizePointerUp}
            onKeyDown={handleResizeKeyDown}
          >
            <span className="ui-drawer__resize-grip" aria-hidden="true" />
          </div>
        ) : null}
        {renderHeader ? (
          <div className="ui-drawer__header">
            {showTitle ? (
              <strong id={hasVisibleTitle ? titleId : undefined} className="ui-drawer__title">
                {title}
              </strong>
            ) : (
              <span />
            )}
            {showClose && allowCloseButton ? (
              <button
                type="button"
                className="ui-btn ui-btn--sm"
                onClick={() => void attemptClose()}
                aria-label={closeAriaLabel}
              >
                <Icon name="close" size={14} />
              </button>
            ) : null}
          </div>
        ) : null}
        <div className={`ui-drawer__body ${contentClassName}`.trim()}>{children}</div>
        {footer ? <div className="ui-drawer__footer">{footer}</div> : null}
      </aside>
    </div>
  );

  return typeof document !== "undefined" && document.body
    ? createPortal(content, document.body)
    : content;
}
