import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { UiSeverity } from "../../types.js";
import { ConfirmDialog, Dialog } from "./Dialog.js";

export interface DialogRenderContext<T = unknown> {
  close: (result?: T) => void;
}

export interface OpenDialogOptions<T = unknown> {
  id?: string;
  title: string;
  subtitle?: string;
  content: ReactNode | ((ctx: DialogRenderContext<T>) => ReactNode);
  footer?: ReactNode | ((ctx: DialogRenderContext<T>) => ReactNode);
  maxWidth?: number;
  dismissible?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface ConfirmDialogOptions {
  id?: string;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  severity?: UiSeverity;
  className?: string;
  style?: CSSProperties;
}

interface CustomDialogEntry {
  kind: "custom";
  id: string;
  options: OpenDialogOptions<unknown>;
  resolve: (value: unknown) => void;
}

interface ConfirmDialogEntry {
  kind: "confirm";
  id: string;
  options: ConfirmDialogOptions;
  resolve: (confirmed: boolean) => void;
}

type DialogEntry = CustomDialogEntry | ConfirmDialogEntry;

export interface DialogContextValue {
  open: <T = void>(options: OpenDialogOptions<T>) => Promise<T | undefined>;
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  close: (id?: string) => void;
  closeAll: () => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export interface DialogProviderProps {
  children: ReactNode;
}

export function DialogProvider({ children }: DialogProviderProps) {
  const [entries, setEntries] = useState<DialogEntry[]>([]);
  const entriesRef = useRef<DialogEntry[]>([]);
  const seqRef = useRef(0);
  entriesRef.current = entries;

  const removeAndResolve = useCallback((id: string, value: unknown) => {
    const target = entriesRef.current.find((entry) => entry.id === id);
    if (!target) return;
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    if (target.kind === "confirm") {
      target.resolve(Boolean(value));
    } else {
      target.resolve(value);
    }
  }, []);

  const open = useCallback(
    <T = void,>(options: OpenDialogOptions<T>): Promise<T | undefined> =>
      new Promise<T | undefined>((resolve) => {
        const id = options.id ?? `ui-dialog-${++seqRef.current}`;
        setEntries((prev) => [
          ...prev,
          {
            kind: "custom",
            id,
            options: options as OpenDialogOptions<unknown>,
            resolve: (val) => resolve(val as T | undefined),
          },
        ]);
      }),
    [],
  );

  const confirm = useCallback(
    (options: ConfirmDialogOptions): Promise<boolean> =>
      new Promise<boolean>((resolve) => {
        const id = options.id ?? `ui-confirm-${++seqRef.current}`;
        setEntries((prev) => [
          ...prev,
          {
            kind: "confirm",
            id,
            options,
            resolve,
          },
        ]);
      }),
    [],
  );

  const close = useCallback(
    (id?: string) => {
      const list = entriesRef.current;
      if (list.length === 0) return;
      const target = id ? list.find((e) => e.id === id) : list[list.length - 1];
      if (!target) return;
      removeAndResolve(target.id, target.kind === "confirm" ? false : undefined);
    },
    [removeAndResolve],
  );

  const closeAll = useCallback(() => {
    const snapshot = entriesRef.current;
    if (snapshot.length === 0) return;
    setEntries([]);
    for (const entry of snapshot) {
      if (entry.kind === "confirm") entry.resolve(false);
      else entry.resolve(undefined);
    }
  }, []);

  const value = useMemo<DialogContextValue>(
    () => ({ open, confirm, close, closeAll }),
    [open, confirm, close, closeAll],
  );

  return (
    <DialogContext.Provider value={value}>
      {children}
      {entries.map((entry, index) => {
        const isActive = index === entries.length - 1;
        if (entry.kind === "confirm") {
          const { options } = entry;
          return (
            <ConfirmDialog
              key={entry.id}
              open
              active={isActive}
              title={options.title}
              description={options.description}
              confirmLabel={options.confirmLabel}
              cancelLabel={options.cancelLabel}
              severity={options.severity}
              className={options.className}
              style={options.style}
              onClose={() => removeAndResolve(entry.id, false)}
              onConfirm={() => removeAndResolve(entry.id, true)}
            />
          );
        }

        const { options } = entry;
        const ctx: DialogRenderContext<unknown> = {
          close: (result) => removeAndResolve(entry.id, result),
        };
        const renderedContent =
          typeof options.content === "function" ? options.content(ctx) : options.content;
        const renderedFooter =
          typeof options.footer === "function" ? options.footer(ctx) : options.footer;

        return (
          <Dialog
            key={entry.id}
            open
            active={isActive}
            title={options.title}
            subtitle={options.subtitle}
            maxWidth={options.maxWidth}
            dismissible={options.dismissible}
            className={options.className}
            style={options.style}
            footer={renderedFooter}
            onClose={() => removeAndResolve(entry.id, undefined)}
          >
            {renderedContent}
          </Dialog>
        );
      })}
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error("useDialog must be used within a <DialogProvider>");
  }
  return ctx;
}
