import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: number;
  dismissible?: boolean;
  /** When false, the dialog is inert (no Escape/Tab handling, no backdrop dismiss). Used for stacked lower dialogs. */
  active?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 480,
  dismissible = true,
  active = true,
  className = "",
  style,
}: DialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const heldFocusRef = useRef(false);
  const prevActiveRef = useRef(active);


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
      const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      (focusables[0] ?? container).focus();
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
        const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        (focusables[0] ?? container).focus();
        heldFocusRef.current = true;
      }
    }
    prevActiveRef.current = active;
  }, [open, active]);

  useEffect(() => {
    if (!open || !active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) {
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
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
  }, [open, dismissible, active]);

  if (!open) return null;

  const content = (
    <div
      className="ui-dialog-backdrop"
      onMouseDown={(e) => {
        if (dismissible && active && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`ui-dialog ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{ maxWidth, ...style }}
      >
        <div className="ui-dialog-head">
          <div>
            <h2 id={titleId} className="ui-dialog-title">
              {title}
            </h2>
            {subtitle ? <p className="ui-dialog-subtitle">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="ui-dialog-close"
            aria-label="Close dialog"
            disabled={!dismissible}
            onClick={() => {
              if (dismissible) onClose();
            }}
          >
            ×
          </button>
        </div>
        <div className="ui-dialog-body">{children}</div>
        {footer ? <div className="ui-dialog-foot">{footer}</div> : null}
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
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  busy?: boolean;
  active?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  busy = false,
  active = true,
  className,
  style,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!busy}
      active={active}
      title={title}
      maxWidth={440}
      className={className}
      style={style}
      footer={
        <>
          <button type="button" className="ui-btn ui-btn--sm" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`ui-btn ui-btn--sm ui-btn--${variant}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </>
      }
    >
      <div className="ui-confirm-dialog__description">{description}</div>
    </Dialog>
  );
}
