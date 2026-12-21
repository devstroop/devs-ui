import { useEffect, useRef, type HTMLAttributes } from "react";
import { Alert, type AlertSeverity } from "./Alert.js";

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
  summary?: string;
  detail: string;
  duration?: number;
  /** Stable identity for timer reuse; changes when the toast is re-shown. */
  nonce?: number;
}

export interface NotificationProps extends HTMLAttributes<HTMLDivElement> {
  items: NotificationItem[];
  position?: NotificationPosition;
  /** Default auto-dismiss delay in ms (requires `onDismiss`). */
  duration?: number;
  /** Called when a notification is dismissed manually or after its `duration` elapses. */
  onDismiss?: (id: string) => void;
}

export function Notification({
  items,
  position = "top-right",
  duration,
  onDismiss,
  className = "",
  style,
  ...rest
}: NotificationProps) {
  const onDismissRef = useRef(onDismiss);
  const timersRef = useRef<Map<string, { timer: ReturnType<typeof setTimeout>; ms: number; item: NotificationItem }>>(
    new Map(),
  );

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
        if (ms !== undefined && ms > 0 && existing.ms === ms && sameInstance) continue;
        clearTimeout(existing.timer);
        timers.delete(item.id);
      }
      if (ms !== undefined && ms > 0) {
        const timer = setTimeout(() => {
          timers.delete(item.id);
          onDismissRef.current?.(item.id);
        }, ms);
        timers.set(item.id, { timer, ms, item });
      }
    }
  }, [items, duration, hasOnDismiss]);

  if (items.length === 0) return null;
  return (
    <div
      className={`ui-notifications ui-notifications--${position} ${className}`.trim()}
      aria-live="polite"
      style={style}
      {...rest}
    >
      {items.map((item) => (
        <Alert
          key={item.id}
          severity={item.severity ?? "info"}
          variant="filled"
          shade="lighter"
          title={item.summary}
          allowClose={Boolean(onDismiss)}
          onClose={() => onDismiss?.(item.id)}
        >
          {item.detail}
        </Alert>
      ))}
    </div>
  );
}
