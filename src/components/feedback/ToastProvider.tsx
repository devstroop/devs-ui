import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AlertSeverity } from "./Alert.js";
import { Notification, type NotificationItem, type NotificationPosition } from "./Notification.js";

export interface ToastOptions {
  id?: string;
  severity?: AlertSeverity;
  summary?: string;
  detail: string;
  duration?: number;
}

export interface ToastContextValue {
  items: NotificationItem[];
  show: (options: ToastOptions) => string;
  info: (detail: string, summary?: string, duration?: number) => string;
  success: (detail: string, summary?: string, duration?: number) => string;
  warning: (detail: string, summary?: string, duration?: number) => string;
  error: (detail: string, summary?: string, duration?: number) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  position?: NotificationPosition;
  /** Default auto-dismiss duration in ms (0 disables auto-dismiss). Default: 4000. */
  duration?: number;
  /** Maximum number of visible toasts retained at once. Default: 5. */
  maxItems?: number;
}

export function ToastProvider({
  children,
  position = "top-right",
  duration = 4000,
  maxItems = 5,
}: ToastProviderProps) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const seqRef = useRef(0);
  const instanceRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => {
    setItems([]);
  }, []);

  const show = useCallback(
    (options: ToastOptions): string => {
      const id = options.id ?? `ui-toast-${++seqRef.current}`;
      const nextItem: NotificationItem = {
        id,
        severity: options.severity ?? "info",
        summary: options.summary,
        detail: options.detail,
        duration: options.duration,
         nonce: ++instanceRef.current,
      };
      setItems((prev) => {
        const filtered = prev.filter((item) => item.id !== id);
        const next = [...filtered, nextItem];
        return maxItems > 0 && next.length > maxItems ? next.slice(next.length - maxItems) : next;
      });
      return id;
    },
    [maxItems],
  );

  const info = useCallback(
    (detail: string, summary?: string, customDuration?: number) =>
      show({ severity: "info", detail, summary, duration: customDuration }),
    [show],
  );

  const success = useCallback(
    (detail: string, summary?: string, customDuration?: number) =>
      show({ severity: "success", detail, summary, duration: customDuration }),
    [show],
  );

  const warning = useCallback(
    (detail: string, summary?: string, customDuration?: number) =>
      show({ severity: "warning", detail, summary, duration: customDuration }),
    [show],
  );

  const error = useCallback(
    (detail: string, summary?: string, customDuration?: number) =>
      show({ severity: "danger", detail, summary, duration: customDuration }),
    [show],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ items, show, info, success, warning, error, dismiss, clear }),
    [items, show, info, success, warning, error, dismiss, clear],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Notification
        items={items}
        position={position}
        duration={duration > 0 ? duration : undefined}
        onDismiss={dismiss}
      />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider>");
  }
  return ctx;
}
