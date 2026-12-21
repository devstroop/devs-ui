import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Icon } from "../fundamentals/Icon.js";
import { Alert, type AlertSeverity, type AlertShade, type AlertVariant } from "./Alert.js";
import { ProgressBar } from "./ProgressBar.js";

export type NotificationPosition =
  | "top-right"
  | "top-left"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "bottom-center";

export interface NotificationItem {
  id: string;
  severity?: AlertSeverity;
  /** Surface variant override (defaults to `"filled"`). */
  variant?: AlertVariant;
  /** Intensity shade override (defaults to `"lighter"`). */
  shade?: AlertShade;
  summary?: ReactNode;
  detail: ReactNode;
  duration?: number;
  /** Render a thin semantic countdown progress bar for timed toasts. */
  showProgress?: boolean;
  /** Called when the toast body is clicked or activated via Enter/Space. */
  onClick?: (item: NotificationItem) => void;
  /** Automatically dismiss the toast when clicked. */
  closeOnClick?: boolean;
  /** Arbitrary user data carried on the notification item. */
  payload?: unknown;
  /** Called on both manual and timed dismissal. */
  onClose?: (item: NotificationItem) => void;
  /** Per-toast inline style override. */
  style?: CSSProperties;
  /** Per-toast CSS class override. */
  className?: string;
  /** Per-toast close button accessible label. */
  closeAriaLabel?: string;
  /** Stable identity for timer reuse; changes when the toast is re-shown. */
  nonce?: number;
}

export interface NotificationProps extends HTMLAttributes<HTMLDivElement> {
  items: NotificationItem[];
  position?: NotificationPosition;
  /** Default auto-dismiss delay in ms (requires `onDismiss`). */
  duration?: number;
  /** Default countdown progress bar visibility for timed toasts. */
  showProgress?: boolean;
  /** Default click-to-close behavior for toasts. */
  closeOnClick?: boolean;
  /** Called when a notification is dismissed manually or after its `duration` elapses. */
  onDismiss?: (id: string) => void;
}

export function Notification({
  items,
  position = "top-right",
  duration,
  showProgress = false,
  closeOnClick = false,
  onDismiss,
  className = "",
  style,
  ...rest
}: NotificationProps) {
  const onDismissRef = useRef(onDismiss);
  const timersRef = useRef<
    Map<string, { timer: ReturnType<typeof setTimeout>; ms: number; item: NotificationItem }>
  >(new Map());

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    return () => {
      for (const entry of timersRef.current.values()) clearTimeout(entry.timer);
      timersRef.current.clear();
    };
  }, []);

  const hasOnDismiss = Boolean(onDismiss);

  useEffect(() => {
    const timers = timersRef.current;
    if (!hasOnDismiss) {
      for (const entry of timers.values()) clearTimeout(entry.timer);
      timers.clear();
      return;
    }

    const activeIds = new Set(items.map((item) => item.id));
    for (const [id, entry] of timers) {
      if (!activeIds.has(id)) {
        clearTimeout(entry.timer);
        timers.delete(id);
      }
    }

    for (const item of items) {
      const ms = item.duration ?? duration;
      const existing = timers.get(item.id);
      if (existing) {
        // Reuse tiers: (1) exact item identity, (2) matching nonce, or
        // (3) both nonce-less (legacy id+duration reuse) for direct callers.
        const sameInstance =
          existing.item === item ||
          (item.nonce !== undefined && existing.item.nonce === item.nonce) ||
          (item.nonce === undefined && existing.item.nonce === undefined);
        if (ms !== undefined && ms > 0 && existing.ms === ms && sameInstance) {
          existing.item = item;
          continue;
        }
        clearTimeout(existing.timer);
        timers.delete(item.id);
      }
      if (ms !== undefined && ms > 0) {
        const timer = setTimeout(() => {
          const entry = timers.get(item.id);
          timers.delete(item.id);
          const currentItem = entry?.item ?? item;
          currentItem.onClose?.(currentItem);
          onDismissRef.current?.(item.id);
        }, ms);
        timers.set(item.id, { timer, ms, item });
      }
    }
  }, [items, duration, hasOnDismiss]);

  const dismissItem = (item: NotificationItem) => {
    const existing = timersRef.current.get(item.id);
    if (existing) {
      clearTimeout(existing.timer);
      timersRef.current.delete(item.id);
    }
    item.onClose?.(item);
    onDismiss?.(item.id);
  };

  if (items.length === 0) return null;
  return (
    <div
      className={`ui-notifications ui-notifications--${position} ${className}`.trim()}
      aria-live="polite"
      style={style}
      {...rest}
    >
      {items.map((item) => {
        const effectiveMs = item.duration ?? duration;
        const isTimed = effectiveMs !== undefined && effectiveMs > 0;
        const shouldShowProgress = Boolean(item.showProgress ?? showProgress) && isTimed;
        const shouldCloseOnClick = Boolean(item.closeOnClick ?? closeOnClick);
        const isInteractive = Boolean(item.onClick || shouldCloseOnClick);

        const activateItem = () => {
          item.onClick?.(item);
          if (shouldCloseOnClick) {
            dismissItem(item);
          }
        };

        const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
          if (!isInteractive || e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activateItem();
          }
        };

        const itemClasses = [
          "ui-notification",
          isInteractive ? "ui-notification--clickable" : "",
          isInteractive && Boolean(onDismiss) ? "ui-notification--dismissible" : "",
          item.className ?? "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div key={item.id} className={itemClasses} style={item.style}>
            {isInteractive ? (
              <>
                <div
                  className="ui-notification__body"
                  role="button"
                  tabIndex={0}
                  onClick={activateItem}
                  onKeyDown={handleKeyDown}
                >
                  <Alert
                    role="presentation"
                    severity={item.severity ?? "info"}
                    variant={item.variant ?? "filled"}
                    shade={item.shade ?? "lighter"}
                    title={item.summary}
                    allowClose={false}
                  >
                    {item.detail}
                  </Alert>
                </div>
                {onDismiss ? (
                  <button
                    type="button"
                    onClick={() => dismissItem(item)}
                    aria-label={item.closeAriaLabel ?? "Close alert"}
                    className="ui-alert__close ui-notification__close"
                  >
                    <Icon name="close" size={14} />
                  </button>
                ) : null}
              </>
            ) : (
              <Alert
                severity={item.severity ?? "info"}
                variant={item.variant ?? "filled"}
                shade={item.shade ?? "lighter"}
                title={item.summary}
                allowClose={Boolean(onDismiss)}
                closeAriaLabel={item.closeAriaLabel}
                onClose={() => dismissItem(item)}
              >
                {item.detail}
              </Alert>
            )}
            {shouldShowProgress ? (
              <ProgressBar
                key={`${item.id}-${item.nonce ?? 0}-${effectiveMs}`}
                value={100}
                severity={item.severity ?? "info"}
                height={3}
                className="ui-notification__progress"
                aria-hidden="true"
                style={{ "--_toast-duration": `${effectiveMs}ms` } as CSSProperties}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
