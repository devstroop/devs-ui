import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { UiSeverity } from "../../types.js";
import { Button } from "../forms/Button.js";
import { renderIcon } from "../fundamentals/Icon.js";

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

const INTERACTIVE_HEADER_SELECTOR = "button, a, input, select, textarea, [role='button']";

function toCssLength(value?: number | string): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

export interface DialogPositionPoint {
  x: number;
  y: number;
}

export interface DialogSizeRect {
  width: number;
  height: number;
}

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  /** Inline styles applied to the icon container; iconColor takes precedence on the icon element. */
  iconStyle?: CSSProperties;
  children: ReactNode;
  footer?: ReactNode;
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  left?: number | string;
  top?: number | string;
  bottom?: number | string;
  showTitle?: boolean;
  showClose?: boolean;
  showMask?: boolean;
  dismissible?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  canClose?: () => boolean | Promise<boolean>;
  /** Optional shared close guard ref, used to coordinate concurrent dismissal paths. */
  closingRef?: RefObject<boolean>;
  autoFocusFirstElement?: boolean;
  draggable?: boolean;
  onDrag?: (position: DialogPositionPoint) => void;
  resizable?: boolean;
  minWidth?: number;
  minHeight?: number;
  onResize?: (size: DialogSizeRect) => void;
  role?: "dialog" | "alertdialog";
  ariaLabel?: string;
  closeAriaLabel?: string;
  resizeAriaLabel?: string;
  /** When false, the dialog is inert (no Escape/Tab handling, no backdrop dismiss). Used for stacked lower dialogs. */
  active?: boolean;
  wrapperClassName?: string;
  contentClassName?: string;
  className?: string;
  style?: CSSProperties;
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  icon,
  iconColor,
  iconStyle,
  children,
  footer,
  width,
  height,
  maxWidth,
  left,
  top,
  bottom,
  showTitle = true,
  showClose = true,
  showMask = true,
  dismissible = true,
  closeOnOverlayClick,
  closeOnEsc,
  canClose,
  closingRef: externalClosingRef,
  autoFocusFirstElement = true,
  draggable = false,
  onDrag,
  resizable = false,
  minWidth = 280,
  minHeight = 180,
  onResize,
  role = "dialog",
  ariaLabel,
  closeAriaLabel = "Close dialog",
  resizeAriaLabel = "Resize dialog",
  active = true,
  wrapperClassName = "",
  contentClassName = "",
  className = "",
  style,
}: DialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const canCloseRef = useRef(canClose);
  canCloseRef.current = canClose;
  const internalClosingRef = useRef(false);
  const closingRef = externalClosingRef ?? internalClosingRef;
  const heldFocusRef = useRef(false);
  const prevActiveRef = useRef(active);

  const [dragOffset, setDragOffset] = useState<DialogPositionPoint>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [resizedSize, setResizedSize] = useState<DialogSizeRect | null>(null);
  const [resizing, setResizing] = useState(false);
  const resizeStartRef = useRef<{
    clientX: number;
    clientY: number;
    startW: number;
    startH: number;
  } | null>(null);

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

  // Reset drag/resize state whenever dialog closes
  useEffect(() => {
    if (!open) {
      setDragOffset({ x: 0, y: 0 });
      setDragging(false);
      dragStartRef.current = null;
      setResizedSize(null);
      setResizing(false);
      resizeStartRef.current = null;
      closingRef.current = false;
    }
  }, [open]);

  // Focus management + restoration run only on open/close, never on active toggles,
  // so deactivating a stacked dialog does not steal focus from the top dialog.
  useEffect(() => {
    if (!open) return;
    heldFocusRef.current = false;
    const previouslyFocused =
      typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null;
    const container = dialogRef.current;
    const openedActive = active;
    if (container && openedActive) {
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

  // Move focus into the dialog when it becomes active after opening
  // (e.g. a stacked lower dialog revealed when the top one closes).
  useEffect(() => {
    if (!open) {
      prevActiveRef.current = active;
      return;
    }
    if (active && !prevActiveRef.current) {
      const container = dialogRef.current;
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && allowEscClose) {
        void attemptClose();
        return;
      }
      if (e.key === "Tab" && showMask && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          e.preventDefault();
          dialogRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement;
        if (e.shiftKey) {
          if (current === first || !dialogRef.current.contains(current)) {
            e.preventDefault();
            last.focus();
          }
        } else if (current === last || !dialogRef.current.contains(current)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, allowEscClose, active, showMask, attemptClose]);

  const handleHeaderPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0) return;
    if ((e.target as HTMLElement | null)?.closest(INTERACTIVE_HEADER_SELECTOR)) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore in synthetic environments without pointer capture
    }
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };

  const handleHeaderPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const next = {
      x: Math.round(dragStartRef.current.originX + (e.clientX - dragStartRef.current.clientX)),
      y: Math.round(dragStartRef.current.originY + (e.clientY - dragStartRef.current.clientY)),
    };
    setDragOffset(next);
    onDrag?.(next);
  };

  const handleHeaderPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleResizePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizable || e.button !== 0 || !dialogRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    const rect = dialogRef.current.getBoundingClientRect();
    const startW = resizedSize?.width ?? (rect.width || (typeof width === "number" ? width : 480));
    const startH = resizedSize?.height ?? (rect.height || (typeof height === "number" ? height : 300));
    setResizing(true);
    resizeStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startW,
      startH,
    };
  };

  const handleResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizing || !resizeStartRef.current) return;
    const maxW = typeof window !== "undefined" && window.innerWidth > 0 ? window.innerWidth - 32 : 2000;
    const maxH = typeof window !== "undefined" && window.innerHeight > 0 ? window.innerHeight - 32 : 2000;
    const nextW = Math.round(
      Math.min(maxW, Math.max(minWidth, resizeStartRef.current.startW + (e.clientX - resizeStartRef.current.clientX))),
    );
    const nextH = Math.round(
      Math.min(maxH, Math.max(minHeight, resizeStartRef.current.startH + (e.clientY - resizeStartRef.current.clientY))),
    );
    const next = { width: nextW, height: nextH };
    setResizedSize(next);
    onResize?.(next);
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
    if (!resizable || !dialogRef.current) return;
    const step = e.shiftKey ? 48 : 16;
    let dW = 0;
    let dH = 0;
    if (e.key === "ArrowRight") dW = step;
    else if (e.key === "ArrowLeft") dW = -step;
    else if (e.key === "ArrowDown") dH = step;
    else if (e.key === "ArrowUp") dH = -step;
    else return;

    e.preventDefault();
    const rect = dialogRef.current.getBoundingClientRect();
    const currentW = resizedSize?.width ?? (rect.width || (typeof width === "number" ? width : 480));
    const currentH = resizedSize?.height ?? (rect.height || (typeof height === "number" ? height : 300));
    const maxW = typeof window !== "undefined" && window.innerWidth > 0 ? window.innerWidth - 32 : 2000;
    const maxH = typeof window !== "undefined" && window.innerHeight > 0 ? window.innerHeight - 32 : 2000;
    const next = {
      width: Math.round(Math.min(maxW, Math.max(minWidth, currentW + dW))),
      height: Math.round(Math.min(maxH, Math.max(minHeight, currentH + dH))),
    };
    setResizedSize(next);
    onResize?.(next);
  };

  if (!open) return null;

  const hasExplicitPosition = left !== undefined || top !== undefined || bottom !== undefined;
  const resolvedMaxWidth =
    resizedSize !== null
      ? "calc(100vw - 32px)"
      : maxWidth !== undefined
        ? toCssLength(maxWidth)
        : width !== undefined
          ? "calc(100vw - 32px)"
          : "480px";

  const dialogInlineStyle: CSSProperties = {
    maxWidth: resolvedMaxWidth,
    ...(width !== undefined ? { width: toCssLength(width) } : {}),
    ...(height !== undefined ? { height: toCssLength(height) } : {}),
    ...(resizedSize ? { width: `${resizedSize.width}px`, height: `${resizedSize.height}px` } : {}),
    ...(hasExplicitPosition
      ? {
          position: "fixed",
          ...(left !== undefined ? { left: toCssLength(left) } : {}),
          ...(top !== undefined ? { top: toCssLength(top) } : {}),
          ...(bottom !== undefined ? { bottom: toCssLength(bottom) } : {}),
        }
      : {}),
    ...(dragOffset.x !== 0 || dragOffset.y !== 0
      ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }
      : {}),
    ...style,
  };

  const renderHeader = showTitle || showClose;
  const hasVisibleTitle = showTitle && title !== undefined && title !== null && title !== "";
  const iconNode = renderIcon(icon, { size: 18, color: iconColor });

  const backdropClasses = [
    "ui-dialog-backdrop",
    !showMask ? "ui-dialog-backdrop--no-mask" : "",
    wrapperClassName,
  ]
    .filter(Boolean)
    .join(" ");

  const dialogClasses = [
    "ui-dialog",
    draggable ? "ui-dialog--draggable" : "",
    dragging ? "ui-dialog--dragging" : "",
    resizable ? "ui-dialog--resizable" : "",
    resizing ? "ui-dialog--resizing" : "",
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
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={dialogClasses}
        role={role}
        aria-modal={showMask ? "true" : undefined}
        aria-labelledby={hasVisibleTitle ? titleId : undefined}
        aria-label={!hasVisibleTitle ? (ariaLabel ?? (typeof title === "string" ? title : "Dialog")) : undefined}
        style={dialogInlineStyle}
      >
        {renderHeader ? (
          <div
            className="ui-dialog-head"
            onPointerDown={handleHeaderPointerDown}
            onPointerMove={handleHeaderPointerMove}
            onPointerUp={handleHeaderPointerUp}
            onPointerCancel={handleHeaderPointerUp}
          >
            <div className="ui-dialog-head__main">
              {showTitle && iconNode ? <span className="ui-dialog-icon" style={iconStyle}>{iconNode}</span> : null}
              {showTitle ? (
                <div className="ui-dialog-head__titles">
                  {hasVisibleTitle ? (
                    <h2 id={titleId} className="ui-dialog-title">
                      {title}
                    </h2>
                  ) : null}
                  {subtitle ? <p className="ui-dialog-subtitle">{subtitle}</p> : null}
                </div>
              ) : null}
            </div>
            {showClose ? (
              <button
                type="button"
                className="ui-dialog-close"
                aria-label={closeAriaLabel}
                disabled={!allowCloseButton}
                onClick={() => {
                  if (allowCloseButton) void attemptClose();
                }}
              >
                ×
              </button>
            ) : null}
          </div>
        ) : null}
        <div className={`ui-dialog-body ${contentClassName}`.trim()}>{children}</div>
        {footer ? <div className="ui-dialog-foot">{footer}</div> : null}
        {resizable ? (
          <div
            className="ui-dialog__resize-handle"
            role="separator"
            tabIndex={0}
            aria-orientation="horizontal"
            aria-label={resizeAriaLabel}
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            onPointerCancel={handleResizePointerUp}
            onKeyDown={handleResizeKeyDown}
          />
        ) : null}
      </div>
    </div>
  );

  return typeof document !== "undefined" && document.body
    ? createPortal(content, document.body)
    : content;
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: ReactNode;
  description: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  iconStyle?: CSSProperties;
  confirmLabel?: string;
  cancelLabel?: string;
  severity?: UiSeverity;
  busy?: boolean;
  active?: boolean;
  showClose?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  canClose?: () => boolean | Promise<boolean>;
  className?: string;
  style?: CSSProperties;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  icon,
  iconColor,
  iconStyle,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  severity = "danger",
  busy = false,
  active = true,
  showClose = true,
  closeOnOverlayClick,
  closeOnEsc,
  canClose,
  className,
  style,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!busy}
      showClose={showClose}
      closeOnOverlayClick={busy ? false : closeOnOverlayClick}
      closeOnEsc={busy ? false : closeOnEsc}
      canClose={canClose}
      active={active}
      role="alertdialog"
      title={title}
      icon={icon}
      iconColor={iconColor}
      iconStyle={iconStyle}
      maxWidth={440}
      className={className}
      style={style}
      footer={
        <>
          <Button size="sm" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            size="sm"
            variant="filled"
            severity={severity}
            onClick={onConfirm}
            isBusy={busy}
            busyText="Working…"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="ui-confirm-dialog__description">{description}</div>
    </Dialog>
  );
}

export interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  iconStyle?: CSSProperties;
  okLabel?: string;
  severity?: UiSeverity;
  active?: boolean;
  showClose?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  canClose?: () => boolean | Promise<boolean>;
  className?: string;
  style?: CSSProperties;
}

export function AlertDialog({
  open,
  onClose,
  title,
  description,
  icon,
  iconColor,
  iconStyle,
  okLabel = "OK",
  severity = "primary",
  active = true,
  showClose = true,
  closeOnOverlayClick,
  closeOnEsc,
  canClose,
  className,
  style,
}: AlertDialogProps) {
  const closingRef = useRef(false);
  const handleOk = async () => {
    if (closingRef.current) return;
    if (canClose) {
      closingRef.current = true;
      try {
        const allowed = await canClose();
        if (!allowed) return;
        onClose();
      } catch {
        return;
      } finally {
        closingRef.current = false;
      }
      return;
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      showClose={showClose}
      closeOnOverlayClick={closeOnOverlayClick}
      closeOnEsc={closeOnEsc}
      canClose={canClose}
      closingRef={closingRef}
      active={active}
      role="alertdialog"
      title={title}
      icon={icon}
      iconColor={iconColor}
      iconStyle={iconStyle}
      maxWidth={440}
      className={className}
      style={style}
      footer={
        <Button size="sm" variant="filled" severity={severity} onClick={() => void handleOk()}>
          {okLabel}
        </Button>
      }
    >
      <div className="ui-confirm-dialog__description">{description}</div>
    </Dialog>
  );
}
