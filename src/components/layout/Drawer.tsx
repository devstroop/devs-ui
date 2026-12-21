import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export type DrawerSide = "left" | "right" | "top" | "bottom";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  side?: DrawerSide;
  width?: number;
  height?: number;
  dismissible?: boolean;
  footer?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  side = "right",
  width = 380,
  height = 320,
  dismissible = true,
  footer,
  className = "",
  style,
  children,
}: DrawerProps) {
  const titleId = useId();
  const drawerRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused =
      typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null;
    const container = drawerRef.current;
    if (container) {
      const focusables = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
      (focusables[0] ?? container).focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dismissible) onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && drawerRef.current) {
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
        const active = document.activeElement;
        if (e.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, dismissible]);

  if (!open) return null;

  const isHorizontalDrawer = side === "top" || side === "bottom";
  const dimensionStyle: CSSProperties = isHorizontalDrawer
    ? { height: `min(${height}px, 100vh)` }
    : { width: `min(${width}px, 100vw)` };

  const content = (
    <div
      className={`ui-drawer-backdrop ui-drawer-backdrop--${side}`}
      onMouseDown={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={!title ? "Drawer" : undefined}
        className={`ui-drawer ui-drawer--${side} ${className}`.trim()}
        style={{ ...dimensionStyle, ...style }}
      >
        <div className="ui-drawer__header">
          <strong id={title ? titleId : undefined} className="ui-drawer__title">
            {title}
          </strong>
          {dismissible ? (
            <button
              type="button"
              className="ui-btn ui-btn--sm"
              onClick={onClose}
              aria-label="Close drawer"
            >
              <Icon name="close" size={14} />
            </button>
          ) : null}
        </div>
        <div className="ui-drawer__body">{children}</div>
        {footer ? <div className="ui-drawer__footer">{footer}</div> : null}
      </aside>
    </div>
  );

  return typeof document !== "undefined" && document.body
    ? createPortal(content, document.body)
    : content;
}
