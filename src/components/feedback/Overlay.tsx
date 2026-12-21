import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ProgressBarCircular } from "./ProgressBarCircular.js";

export interface OverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether the overlay is active. */
  isBusy?: boolean;
  /** @deprecated Alias for `isBusy` (backwards compatibility). */
  open?: boolean;
  /** Optional status text shown below the busy indicator. */
  text?: string;
  /** Custom content rendered inside the overlay body instead of the default spinner/text. */
  template?: ReactNode;
  /** Whether to show the circular busy indicator when no `template` is provided. */
  showBusyIndicator?: boolean;
  /** Diameter in px of the default busy indicator. */
  busyIndicatorSize?: number;
  /** Apply a frosted backdrop blur over the covered content. */
  blur?: boolean;
  /** Render a transparent backdrop instead of the tinted veil. */
  transparent?: boolean;
  /** Cover the full viewport via portal instead of the wrapped container. */
  fullScreen?: boolean;
  /** Close when clicking the overlay surface (or pressing Escape). */
  closeOnClick?: boolean;
  /** @deprecated Alias for `closeOnClick` (backwards compatibility). */
  dismissible?: boolean;
  /** Delay in ms before showing the overlay (avoids flicker on fast operations). */
  delay?: number;
  /** Minimum duration in ms to keep the overlay visible once shown. */
  minimumDuration?: number;
  onClose?: () => void;
  /** Target content to cover when used as a scoped container overlay. */
  children?: ReactNode;
}

export function Overlay({
  isBusy,
  open,
  text,
  template,
  showBusyIndicator = true,
  busyIndicatorSize = 36,
  blur = false,
  transparent = false,
  fullScreen = false,
  closeOnClick,
  dismissible,
  delay = 0,
  minimumDuration = 0,
  onClose,
  className = "",
  style,
  children,
  ...rest
}: OverlayProps) {
  const active = isBusy ?? open ?? false;
  const canClose = closeOnClick ?? dismissible ?? false;

  const [visible, setVisible] = useState(active && delay === 0);
  const shownAtRef = useRef<number | null>(active && delay === 0 ? Date.now() : null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (active) {
      if (visible) return;
      if (delay > 0) {
        timer = setTimeout(() => {
          shownAtRef.current = Date.now();
          setVisible(true);
        }, delay);
      } else {
        shownAtRef.current = Date.now();
        setVisible(true);
      }
    } else if (visible) {
      const elapsed = shownAtRef.current ? Date.now() - shownAtRef.current : minimumDuration;
      const remaining = Math.max(0, minimumDuration - elapsed);
      if (remaining > 0) {
        timer = setTimeout(() => {
          shownAtRef.current = null;
          setVisible(false);
        }, remaining);
      } else {
        shownAtRef.current = null;
        setVisible(false);
      }
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [active, delay, minimumDuration, visible]);

  useEffect(() => {
    if (!visible || !canClose || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, canClose, onClose]);

  const isScopedContainer = Boolean(children) && !fullScreen;
  const { onClick: restOnClick, ...otherRest } = rest;

  const overlayClasses = [
    "ui-overlay",
    blur ? "ui-overlay--blur" : "",
    transparent ? "ui-overlay--transparent" : "",
    canClose ? "ui-overlay--closable" : "",
    fullScreen ? "ui-overlay--fullscreen" : "",
    !isScopedContainer ? className : "",
  ]
    .filter(Boolean)
    .join(" ");

  const overlayElement = visible ? (
    <div
      {...(!isScopedContainer ? otherRest : undefined)}
      className={overlayClasses}
      role={fullScreen ? "status" : undefined}
      aria-live={fullScreen ? "polite" : undefined}
      onClick={(e) => {
        if (!isScopedContainer) restOnClick?.(e);
        if (canClose && (!template || e.target === e.currentTarget)) {
          onClose?.();
        }
      }}
      style={!isScopedContainer ? style : undefined}
    >
      <div
        className="ui-overlay__body"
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
                size={busyIndicatorSize}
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
        className={`ui-overlay-container ${className}`.trim()}
        aria-busy={visible || undefined}
        style={style}
      >
        <div className="ui-overlay-content" inert={visible || undefined}>
          {children}
        </div>
        {overlayElement}
      </div>
    );
  }

  return overlayElement;
}
