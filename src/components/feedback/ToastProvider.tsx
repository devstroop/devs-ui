import {
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { AlertSeverity, AlertShade, AlertVariant } from "./Alert.js";
import { Notification, type NotificationItem, type NotificationPosition } from "./Notification.js";

export interface ToastOptions {
  id?: string;
  severity?: AlertSeverity;
  variant?: AlertVariant;
  shade?: AlertShade;
  summary?: ReactNode;
  detail: ReactNode;
  duration?: number;
  showProgress?: boolean;
  onClick?: (item: NotificationItem) => void;
  closeOnClick?: boolean;
  payload?: unknown;
  onClose?: (item: NotificationItem) => void;
  style?: CSSProperties;
  className?: string;
  closeAriaLabel?: string;
}

export type ToastShorthandOptions = Omit<ToastOptions, "severity" | "detail">;

export interface ToastShorthandFn {
  (detail: ReactNode, options?: ToastShorthandOptions): string;
  (
    detail: ReactNode,
    summary?: ReactNode,
    durationOrOptions?: number | ToastShorthandOptions,
    options?: ToastShorthandOptions,
  ): string;
}

export interface ToastContextValue {
  items: NotificationItem[];
  show: (options: ToastOptions) => string;
  info: ToastShorthandFn;
  success: ToastShorthandFn;
  warning: ToastShorthandFn;
  error: ToastShorthandFn;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  position?: NotificationPosition;
  /** Default auto-dismiss duration in ms (0 disables auto-dismiss). Default: 4000. */
  duration?: number;
  /** Default countdown progress bar visibility for timed toasts. */
  showProgress?: boolean;
  /** Default click-to-close behavior for toasts. */
  closeOnClick?: boolean;
  /** Maximum number of visible toasts retained at once. Default: 5. */
  maxItems?: number;
}

function isOptionsObject(value: unknown): value is ToastShorthandOptions {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !isValidElement(value)
  );
}

function normalizeShorthandArgs(
  severity: AlertSeverity,
  detail: ReactNode,
  summaryOrOptions?: ReactNode | ToastShorthandOptions,
  durationOrOptions?: number | ToastShorthandOptions,
  trailingOptions?: ToastShorthandOptions,
): ToastOptions {
  if (isOptionsObject(summaryOrOptions)) {
    return { ...summaryOrOptions, severity, detail };
  }
  if (isOptionsObject(durationOrOptions)) {
    return {
      ...durationOrOptions,
      severity,
      detail,
      summary: summaryOrOptions ?? durationOrOptions.summary,
    };
  }
  return {
    ...trailingOptions,
    severity,
    detail,
    summary: summaryOrOptions ?? trailingOptions?.summary,
    duration: durationOrOptions ?? trailingOptions?.duration,
  };
}

export function ToastProvider({
  children,
  position = "top-right",
  duration = 4000,
  showProgress = false,
  closeOnClick = false,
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
        variant: options.variant,
        shade: options.shade,
        summary: options.summary,
        detail: options.detail,
        duration: options.duration,
        showProgress: options.showProgress,
        onClick: options.onClick,
        closeOnClick: options.closeOnClick,
        payload: options.payload,
        onClose: options.onClose,
        style: options.style,
        className: options.className,
        closeAriaLabel: options.closeAriaLabel,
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

  const info = useCallback<ToastShorthandFn>(
    (
      detail: ReactNode,
      summaryOrOptions?: ReactNode | ToastShorthandOptions,
      durationOrOptions?: number | ToastShorthandOptions,
      options?: ToastShorthandOptions,
    ) => show(normalizeShorthandArgs("info", detail, summaryOrOptions, durationOrOptions, options)),
    [show],
  );

  const success = useCallback<ToastShorthandFn>(
    (
      detail: ReactNode,
      summaryOrOptions?: ReactNode | ToastShorthandOptions,
      durationOrOptions?: number | ToastShorthandOptions,
      options?: ToastShorthandOptions,
    ) =>
      show(normalizeShorthandArgs("success", detail, summaryOrOptions, durationOrOptions, options)),
    [show],
  );

  const warning = useCallback<ToastShorthandFn>(
    (
      detail: ReactNode,
      summaryOrOptions?: ReactNode | ToastShorthandOptions,
      durationOrOptions?: number | ToastShorthandOptions,
      options?: ToastShorthandOptions,
    ) =>
      show(normalizeShorthandArgs("warning", detail, summaryOrOptions, durationOrOptions, options)),
    [show],
  );

  const error = useCallback<ToastShorthandFn>(
    (
      detail: ReactNode,
      summaryOrOptions?: ReactNode | ToastShorthandOptions,
      durationOrOptions?: number | ToastShorthandOptions,
      options?: ToastShorthandOptions,
    ) =>
      show(normalizeShorthandArgs("danger", detail, summaryOrOptions, durationOrOptions, options)),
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
        showProgress={showProgress}
        closeOnClick={closeOnClick}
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
