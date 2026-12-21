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
import {
  AlertDialog,
  ConfirmDialog,
  Dialog,
  type DialogPositionPoint,
  type DialogSizeRect,
} from "./Dialog.js";
import { Drawer, type DrawerSide, type DrawerSizeRect } from "./Drawer.js";

export interface DialogRenderContext<T = unknown> {
  close: (result?: T) => void;
  update: (patch: Partial<OpenDialogOptions<T>>) => void;
}

export interface SideDialogRenderContext<T = unknown> {
  close: (result?: T) => void;
  update: (patch: Partial<OpenSideDialogOptions<T>>) => void;
}

export interface OpenDialogOptions<T = unknown> {
  id?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  iconStyle?: CSSProperties;
  content: ReactNode | ((ctx: DialogRenderContext<T>) => ReactNode);
  footer?: ReactNode | ((ctx: DialogRenderContext<T>) => ReactNode);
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
  wrapperClassName?: string;
  contentClassName?: string;
  className?: string;
  style?: CSSProperties;
}

export interface ConfirmDialogOptions {
  id?: string;
  title: ReactNode;
  description: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  iconStyle?: CSSProperties;
  confirmLabel?: string;
  cancelLabel?: string;
  severity?: UiSeverity;
  showClose?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  canClose?: () => boolean | Promise<boolean>;
  className?: string;
  style?: CSSProperties;
}

export interface AlertDialogOptions {
  id?: string;
  title: ReactNode;
  description: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  iconStyle?: CSSProperties;
  okLabel?: string;
  severity?: UiSeverity;
  showClose?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  canClose?: () => boolean | Promise<boolean>;
  className?: string;
  style?: CSSProperties;
}

export interface OpenSideDialogOptions<T = unknown> {
  id?: string;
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
  content: ReactNode | ((ctx: SideDialogRenderContext<T>) => ReactNode);
  footer?: ReactNode | ((ctx: SideDialogRenderContext<T>) => ReactNode);
  wrapperClassName?: string;
  contentClassName?: string;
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

interface AlertDialogEntry {
  kind: "alert";
  id: string;
  options: AlertDialogOptions;
  resolve: () => void;
}

type DialogEntry = CustomDialogEntry | ConfirmDialogEntry | AlertDialogEntry;

interface SideDialogEntry {
  id: string;
  options: OpenSideDialogOptions<unknown>;
  resolve: (value: unknown) => void;
}

export interface DialogContextValue {
  open: <T = void>(options: OpenDialogOptions<T>) => Promise<T | undefined>;
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  alert: (options: AlertDialogOptions) => Promise<void>;
  openSide: <T = void>(options: OpenSideDialogOptions<T>) => Promise<T | undefined>;
  update: (id: string, patch: Partial<OpenDialogOptions<unknown>>) => void;
  updateSide: (patch: Partial<OpenSideDialogOptions<unknown>>) => void;
  closeSide: (result?: unknown) => void;
  close: (id?: string, result?: unknown) => void;
  closeAll: () => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export interface DialogProviderProps {
  children: ReactNode;
}

export function DialogProvider({ children }: DialogProviderProps) {
  const [entries, setEntries] = useState<DialogEntry[]>([]);
  const [sideEntry, setSideEntry] = useState<SideDialogEntry | null>(null);
  const entriesRef = useRef<DialogEntry[]>([]);
  const sideEntryRef = useRef<SideDialogEntry | null>(null);
  const seqRef = useRef(0);
  entriesRef.current = entries;
  sideEntryRef.current = sideEntry;

  const removeAndResolve = useCallback((id: string, value: unknown) => {
    const target = entriesRef.current.find((entry) => entry.id === id);
    if (!target) return;
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    if (target.kind === "confirm") {
      target.resolve(Boolean(value));
    } else if (target.kind === "alert") {
      target.resolve();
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

  const alert = useCallback(
    (options: AlertDialogOptions): Promise<void> =>
      new Promise<void>((resolve) => {
        const id = options.id ?? `ui-alert-${++seqRef.current}`;
        setEntries((prev) => [
          ...prev,
          {
            kind: "alert",
            id,
            options,
            resolve,
          },
        ]);
      }),
    [],
  );

  const update = useCallback((id: string, patch: Partial<OpenDialogOptions<unknown>>) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id && entry.kind === "custom"
          ? { ...entry, options: { ...entry.options, ...patch } }
          : entry,
      ),
    );
  }, []);

  const updateSide = useCallback((patch: Partial<OpenSideDialogOptions<unknown>>) => {
    setSideEntry((prev) => (prev ? { ...prev, options: { ...prev.options, ...patch } } : prev));
  }, []);

  const closeSide = useCallback((result?: unknown) => {
    const current = sideEntryRef.current;
    if (!current) return;
    sideEntryRef.current = null;
    setSideEntry(null);
    current.resolve(result);
  }, []);

  const openSide = useCallback(
    <T = void,>(options: OpenSideDialogOptions<T>): Promise<T | undefined> =>
      new Promise<T | undefined>((resolve) => {
        const previous = sideEntryRef.current;
        if (previous) {
          previous.resolve(undefined);
        }
        const id = options.id ?? `ui-side-dialog-${++seqRef.current}`;
        const next: SideDialogEntry = {
          id,
          options: options as OpenSideDialogOptions<unknown>,
          resolve: (val) => resolve(val as T | undefined),
        };
        sideEntryRef.current = next;
        setSideEntry(next);
      }),
    [],
  );

  const close = useCallback(
    (id?: string, result?: unknown) => {
      const list = entriesRef.current;
      if (list.length === 0) return;
      const target = id ? list.find((e) => e.id === id) : list[list.length - 1];
      if (!target) return;
      removeAndResolve(
        target.id,
        result !== undefined ? result : target.kind === "confirm" ? false : undefined,
      );
    },
    [removeAndResolve],
  );

  const closeAll = useCallback(() => {
    const snapshot = entriesRef.current;
    if (snapshot.length > 0) {
      setEntries([]);
      for (const entry of snapshot) {
        if (entry.kind === "confirm") entry.resolve(false);
        else if (entry.kind === "alert") entry.resolve();
        else entry.resolve(undefined);
      }
    }
    const side = sideEntryRef.current;
    if (side) {
      sideEntryRef.current = null;
      setSideEntry(null);
      side.resolve(undefined);
    }
  }, []);

  const value = useMemo<DialogContextValue>(
    () => ({ open, confirm, alert, openSide, update, updateSide, closeSide, close, closeAll }),
    [open, confirm, alert, openSide, update, updateSide, closeSide, close, closeAll],
  );

  const renderSideDialog = () => {
    if (!sideEntry) return null;
    const { options } = sideEntry;
    const ctx: SideDialogRenderContext<unknown> = {
      close: (result) => closeSide(result),
      update: (patch) => updateSide(patch),
    };
    const renderedContent =
      typeof options.content === "function" ? options.content(ctx) : options.content;
    const renderedFooter =
      typeof options.footer === "function" ? options.footer(ctx) : options.footer;

    return (
      <Drawer
        key={sideEntry.id}
        open
        active={entries.length === 0}
        title={options.title}
        side={options.side}
        width={options.width}
        height={options.height}
        showTitle={options.showTitle}
        showClose={options.showClose}
        showMask={options.showMask}
        dismissible={options.dismissible}
        closeOnOverlayClick={options.closeOnOverlayClick}
        closeOnEsc={options.closeOnEsc}
        canClose={options.canClose}
        autoFocusFirstElement={options.autoFocusFirstElement}
        resizable={options.resizable}
        minWidth={options.minWidth}
        minHeight={options.minHeight}
        onResize={options.onResize}
        resizeBarAriaLabel={options.resizeBarAriaLabel}
        resizeBarTitle={options.resizeBarTitle}
        closeAriaLabel={options.closeAriaLabel}
        ariaLabel={options.ariaLabel}
        wrapperClassName={options.wrapperClassName}
        contentClassName={options.contentClassName}
        className={options.className}
        style={options.style}
        footer={renderedFooter}
        onClose={() => closeSide(undefined)}
      >
        {renderedContent}
      </Drawer>
    );
  };

  return (
    <DialogContext.Provider value={value}>
      {children}
      {renderSideDialog()}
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
              icon={options.icon}
              iconColor={options.iconColor}
              iconStyle={options.iconStyle}
              confirmLabel={options.confirmLabel}
              cancelLabel={options.cancelLabel}
              severity={options.severity}
              showClose={options.showClose}
              closeOnOverlayClick={options.closeOnOverlayClick}
              closeOnEsc={options.closeOnEsc}
              canClose={options.canClose}
              className={options.className}
              style={options.style}
              onClose={() => removeAndResolve(entry.id, false)}
              onConfirm={() => removeAndResolve(entry.id, true)}
            />
          );
        }

        if (entry.kind === "alert") {
          const { options } = entry;
          return (
            <AlertDialog
              key={entry.id}
              open
              active={isActive}
              title={options.title}
              description={options.description}
              icon={options.icon}
              iconColor={options.iconColor}
              iconStyle={options.iconStyle}
              okLabel={options.okLabel}
              severity={options.severity}
              showClose={options.showClose}
              closeOnOverlayClick={options.closeOnOverlayClick}
              closeOnEsc={options.closeOnEsc}
              canClose={options.canClose}
              className={options.className}
              style={options.style}
              onClose={() => removeAndResolve(entry.id, undefined)}
            />
          );
        }

        const { options } = entry;
        const ctx: DialogRenderContext<unknown> = {
          close: (result) => removeAndResolve(entry.id, result),
          update: (patch) => update(entry.id, patch),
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
            icon={options.icon}
            iconColor={options.iconColor}
            iconStyle={options.iconStyle}
            width={options.width}
            height={options.height}
            maxWidth={options.maxWidth}
            left={options.left}
            top={options.top}
            bottom={options.bottom}
            showTitle={options.showTitle}
            showClose={options.showClose}
            showMask={options.showMask}
            dismissible={options.dismissible}
            closeOnOverlayClick={options.closeOnOverlayClick}
            closeOnEsc={options.closeOnEsc}
            canClose={options.canClose}
            autoFocusFirstElement={options.autoFocusFirstElement}
            draggable={options.draggable}
            onDrag={options.onDrag}
            resizable={options.resizable}
            minWidth={options.minWidth}
            minHeight={options.minHeight}
            onResize={options.onResize}
            role={options.role}
            ariaLabel={options.ariaLabel}
            closeAriaLabel={options.closeAriaLabel}
            wrapperClassName={options.wrapperClassName}
            contentClassName={options.contentClassName}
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
