import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type Key,
  type ReactNode,
} from "react";

export interface DropZoneRef<TZoneValue = unknown> {
  value: TZoneValue;
}

export type DropInsertPosition = "before" | "after";

export interface DropZoneItemEventArgs<TItem = unknown, TZoneValue = unknown> {
  readonly item: TItem;
  readonly fromZone: DropZoneRef<TZoneValue>;
  readonly toZone?: DropZoneRef<TZoneValue>;
  readonly toItem?: TItem;
  readonly insertPosition?: DropInsertPosition;
  readonly dataTransfer?: DataTransfer | null;
}

export interface DropZoneItemRenderConfig {
  draggable?: boolean;
  visible?: boolean;
  className?: string;
  style?: CSSProperties;
  attributes?: Record<string, unknown>;
}

export interface DropZoneItemRenderEventArgs<TItem = unknown, TZoneValue = unknown> {
  item: TItem;
  zone: DropZoneRef<TZoneValue>;
  draggable: boolean;
  visible: boolean;
  className?: string;
  style?: CSSProperties;
  attributes: Record<string, unknown>;
}

interface DropZoneCallbacks<TItem = unknown, TZoneValue = unknown> {
  itemSelector: (item: TItem, zone: DropZoneRef<TZoneValue>) => boolean;
  renderItem?: (item: TItem, zone: DropZoneRef<TZoneValue>) => ReactNode;
  getItemKey?: (item: TItem, index: number) => Key;
  canDrop?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => boolean;
  itemRender?: (
    args: DropZoneItemRenderEventArgs<TItem, TZoneValue>,
  ) => DropZoneItemRenderConfig | void;
  onDrop?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => void;
  onDragStart?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => void;
  onDragEnd?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => void;
}

interface DropZoneContextValue<TItem = unknown, TZoneValue = unknown> {
  data: readonly TItem[];
  callbacksRef: { current: DropZoneCallbacks<TItem, TZoneValue> };
  getPayload: () => DropZoneItemEventArgs<TItem, TZoneValue> | null;
  setPayload: (payload: DropZoneItemEventArgs<TItem, TZoneValue> | null) => void;
  updatePayload: (
    patch: Partial<DropZoneItemEventArgs<TItem, TZoneValue>>,
  ) => DropZoneItemEventArgs<TItem, TZoneValue> | null;
  dragSessionId: number;
  endDragSession: () => void;
}

const DropZoneContext = createContext<DropZoneContextValue<any, any> | null>(null);

export interface DropZoneContainerProps<TItem = unknown, TZoneValue = unknown> {
  data: readonly TItem[];
  itemSelector: (item: TItem, zone: DropZoneRef<TZoneValue>) => boolean;
  renderItem?: (item: TItem, zone: DropZoneRef<TZoneValue>) => ReactNode;
  template?: (item: TItem, zone: DropZoneRef<TZoneValue>) => ReactNode;
  getItemKey?: (item: TItem, index: number) => Key;
  canDrop?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => boolean;
  itemRender?: (
    args: DropZoneItemRenderEventArgs<TItem, TZoneValue>,
  ) => DropZoneItemRenderConfig | void;
  onDrop?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => void;
  onDragStart?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => void;
  onDragEnd?: (args: DropZoneItemEventArgs<TItem, TZoneValue>) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function DropZoneContainer<TItem = unknown, TZoneValue = unknown>({
  data,
  itemSelector,
  renderItem,
  template,
  getItemKey,
  canDrop,
  itemRender,
  onDrop,
  onDragStart,
  onDragEnd,
  className,
  style,
  children,
}: DropZoneContainerProps<TItem, TZoneValue>) {
  const payloadRef = useRef<DropZoneItemEventArgs<TItem, TZoneValue> | null>(null);
  const [dragSessionId, setDragSessionId] = useState(0);

  const callbacks: DropZoneCallbacks<TItem, TZoneValue> = {
    itemSelector,
    renderItem: renderItem ?? template,
    getItemKey,
    canDrop,
    itemRender,
    onDrop,
    onDragStart,
    onDragEnd,
  };
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  const getPayload = useCallback(() => payloadRef.current, []);
  const setPayload = useCallback(
    (next: DropZoneItemEventArgs<TItem, TZoneValue> | null) => {
      payloadRef.current = next ? { ...next } : null;
    },
    [],
  );
  const updatePayload = useCallback(
    (patch: Partial<DropZoneItemEventArgs<TItem, TZoneValue>>) => {
      const current = payloadRef.current;
      if (!current) return null;
      const next: DropZoneItemEventArgs<TItem, TZoneValue> = { ...current, ...patch };
      payloadRef.current = next;
      return next;
    },
    [],
  );
  const endDragSession = useCallback(() => {
    payloadRef.current = null;
    setDragSessionId((n) => n + 1);
  }, []);

  const ctx = useMemo<DropZoneContextValue<TItem, TZoneValue>>(
    () => ({
      data,
      callbacksRef,
      getPayload,
      setPayload,
      updatePayload,
      dragSessionId,
      endDragSession,
    }),
    [data, getPayload, setPayload, updatePayload, dragSessionId, endDragSession],
  );

  return (
    <DropZoneContext.Provider value={ctx}>
      <div
        className={["dx-dropzone-container", className].filter(Boolean).join(" ")}
        style={style}
      >
        {children}
      </div>
    </DropZoneContext.Provider>
  );
}

export interface DropZoneItemProps<TItem = unknown, TZoneValue = unknown> {
  item: TItem;
  zone: DropZoneRef<TZoneValue>;
  draggable?: boolean;
  className?: string;
  style?: CSSProperties;
  attributes?: Record<string, unknown>;
  children?: ReactNode;
}

export function DropZoneItem<TItem = unknown, TZoneValue = unknown>({
  item,
  zone,
  draggable = true,
  className,
  style,
  attributes,
  children,
}: DropZoneItemProps<TItem, TZoneValue>) {
  const ctx = useContext(DropZoneContext) as DropZoneContextValue<TItem, TZoneValue> | null;
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dropState, setDropState] = useState<{
    session: number;
    status: "can-drop" | "no-drop" | null;
    position: DropInsertPosition | null;
  }>({ session: -1, status: null, position: null });

  const isActiveSession = ctx !== null && dropState.session === ctx.dragSessionId;
  const activeDropStatus = isActiveSession ? dropState.status : null;
  const activeInsertPosition = isActiveSession ? dropState.position : null;

  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    if (!draggable || !ctx) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.effectAllowed = "move";
    try {
      e.dataTransfer.setData("text/plain", "");
    } catch {
      // Some environments disallow setData on synthetic events
    }
    const payload: DropZoneItemEventArgs<TItem, TZoneValue> = {
      item,
      fromZone: zone,
      dataTransfer: e.dataTransfer,
    };
    ctx.setPayload(payload);
    setIsDragging(true);
    ctx.callbacksRef.current.onDragStart?.(payload);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!ctx || !ctx.getPayload()) return;
    e.preventDefault();
    dragDepthRef.current += 1;
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!ctx || !ctx.getPayload()) return;
    e.preventDefault();

    const rect = e.currentTarget.getBoundingClientRect();
    const position: DropInsertPosition =
      e.clientY >= rect.top + rect.height / 2 ? "after" : "before";

    const nextPayload = ctx.updatePayload({
      toZone: zone,
      toItem: item,
      insertPosition: position,
      dataTransfer: e.dataTransfer,
    });
    if (!nextPayload) return;

    const canDrop = ctx.callbacksRef.current.canDrop;
    const allowed = canDrop ? canDrop(nextPayload) : true;
    e.dataTransfer.dropEffect = allowed ? "move" : "none";

    const nextStatus = allowed ? "can-drop" : "no-drop";
    const nextPos = allowed && nextPayload.item !== item ? position : null;
    setDropState((prev) =>
      prev.session === ctx.dragSessionId &&
      prev.status === nextStatus &&
      prev.position === nextPos
        ? prev
        : { session: ctx.dragSessionId, status: nextStatus, position: nextPos },
    );
  };

  const handleDragLeave = () => {
    dragDepthRef.current = Math.max(dragDepthRef.current - 1, 0);
    if (dragDepthRef.current === 0) {
      setDropState({ session: -1, status: null, position: null });
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setDropState({ session: -1, status: null, position: null });
    if (!ctx || !ctx.getPayload()) return;
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const payload = ctx.updatePayload({
      toZone: zone,
      toItem: item,
      insertPosition:
        e.clientY >= rect.top + rect.height / 2 ? "after" : "before",
      dataTransfer: e.dataTransfer,
    });
    if (payload) {
      const canDrop = ctx.callbacksRef.current.canDrop;
      const allowed = canDrop ? canDrop(payload) : true;
      if (allowed) {
        ctx.callbacksRef.current.onDrop?.(payload);
      }
      ctx.endDragSession();
    }
  };

  const handleDragEnd = (e: DragEvent<HTMLDivElement>) => {
    dragDepthRef.current = 0;
    setIsDragging(false);
    setDropState({ session: -1, status: null, position: null });
    if (!ctx) return;
    const payload = ctx.updatePayload({ dataTransfer: e.dataTransfer });
    if (payload) {
      ctx.callbacksRef.current.onDragEnd?.(payload);
    }
    ctx.endDragSession();
  };

  const {
    className: attrClassName,
    style: attrStyle,
    draggable: attrDraggable,
    ...restAttributes
  } = (attributes ?? {}) as Record<string, unknown>;

  const resolvedDraggable =
    typeof attrDraggable === "boolean"
      ? attrDraggable
      : attrDraggable === "false"
        ? false
        : draggable;

  const classes = [
    "dx-dropzone-item",
    activeDropStatus === "can-drop" ? "dx-can-drop" : "",
    activeDropStatus === "no-drop" ? "dx-no-drop" : "",
    activeInsertPosition === "before" ? "dx-dropzone-item--drop-before" : "",
    activeInsertPosition === "after" ? "dx-dropzone-item--drop-after" : "",
    isDragging ? "dx-dragging" : "",
    className,
    typeof attrClassName === "string" ? attrClassName : "",
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle: CSSProperties | undefined =
    style || (attrStyle && typeof attrStyle === "object")
      ? { ...(attrStyle as CSSProperties | undefined), ...style }
      : undefined;

  return (
    <div
      role="listitem"
      aria-disabled={resolvedDraggable ? undefined : true}
      {...restAttributes}
      draggable={resolvedDraggable}
      className={classes}
      style={mergedStyle}
      onDragStart={handleDragStart}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
    >
      {children}
    </div>
  );
}

export type DropZoneTone = "default" | "neutral" | "info" | "ok" | "warn" | "err";

export interface DropZoneProps<TZoneValue = unknown> {
  value?: TZoneValue;
  tone?: DropZoneTone;
  footer?: ReactNode;
  emptyContent?: ReactNode;
  onDropFiles?: (files: File[]) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function defaultItemKey(item: unknown, index: number): Key {
  if (item && typeof item === "object" && "id" in item) {
    const id = (item as { id?: unknown }).id;
    if (typeof id === "string" || typeof id === "number") return id;
  }
  return index;
}

function hasDraggedFiles(e: DragEvent<HTMLDivElement>): boolean {
  const types = e.dataTransfer?.types;
  return Boolean(types && Array.from(types).includes("Files"));
}

export function DropZone<TZoneValue = unknown>({
  value,
  tone = "default",
  footer,
  emptyContent,
  onDropFiles,
  className,
  style,
  children,
}: DropZoneProps<TZoneValue>) {
  const ctx = useContext(DropZoneContext) as DropZoneContextValue<unknown, TZoneValue> | null;
  const dragDepthRef = useRef(0);
  const [dropState, setDropState] = useState<{
    session: number;
    status: "can-drop" | "no-drop" | null;
  }>({ session: -1, status: null });

  const zoneRef = useMemo<DropZoneRef<TZoneValue>>(
    () => ({ value: value as TZoneValue }),
    [value],
  );

  // Standalone file-drop mode when not inside a DropZoneContainer
  if (!ctx) {
    const fileDragging = dropState.status === "can-drop";
    return (
      <div
        className={[
          "dx-dropzone",
          "dx-dropzone--files",
          fileDragging ? "dx-can-drop" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
        onDragEnter={(e) => {
          if (!hasDraggedFiles(e)) return;
          e.preventDefault();
          dragDepthRef.current += 1;
          setDropState({ session: 0, status: "can-drop" });
        }}
        onDragOver={(e) => {
          if (!hasDraggedFiles(e)) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={() => {
          dragDepthRef.current = Math.max(dragDepthRef.current - 1, 0);
          if (dragDepthRef.current === 0) {
            setDropState({ session: -1, status: null });
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepthRef.current = 0;
          setDropState({ session: -1, status: null });
          if (onDropFiles && e.dataTransfer.files.length > 0) {
            onDropFiles(Array.from(e.dataTransfer.files));
          }
        }}
      >
        {children ?? "Drop files here"}
        {footer}
      </div>
    );
  }

  const activeDropStatus =
    dropState.session === ctx.dragSessionId ? dropState.status : null;

  const { itemSelector, itemRender, getItemKey, renderItem } = ctx.callbacksRef.current;
  const renderedItems = ctx.data
    .filter((item) => itemSelector(item, zoneRef))
    .map((item, idx) => {
      const renderArgs: DropZoneItemRenderEventArgs<unknown, TZoneValue> = {
        item,
        zone: zoneRef,
        draggable: true,
        visible: true,
        attributes: {},
      };
      const returned = itemRender?.(renderArgs);
      const resolvedVisible = returned?.visible ?? renderArgs.visible;
      if (!resolvedVisible) return null;

      const resolvedDraggable = returned?.draggable ?? renderArgs.draggable;
      const resolvedClassName = returned?.className ?? renderArgs.className;
      const resolvedStyle = returned?.style ?? renderArgs.style;
      const resolvedAttributes = returned?.attributes ?? renderArgs.attributes;

      const key = getItemKey ? getItemKey(item, idx) : defaultItemKey(item, idx);
      return (
        <DropZoneItem
          key={key}
          item={item}
          zone={zoneRef}
          draggable={resolvedDraggable}
          className={resolvedClassName}
          style={resolvedStyle}
          attributes={resolvedAttributes}
        >
          {renderItem ? renderItem(item, zoneRef) : String(item)}
        </DropZoneItem>
      );
    })
    .filter(Boolean);

  const evaluateCanDrop = (e: DragEvent<HTMLDivElement>) => {
    const nextPayload = ctx.updatePayload({
      toZone: zoneRef,
      dataTransfer: e.dataTransfer,
    });
    if (!nextPayload) return false;
    const canDrop = ctx.callbacksRef.current.canDrop;
    return canDrop ? canDrop(nextPayload) : true;
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (ctx.getPayload()) {
      e.preventDefault();
      dragDepthRef.current += 1;
      return;
    }
    if (onDropFiles && hasDraggedFiles(e)) {
      e.preventDefault();
      dragDepthRef.current += 1;
      setDropState({ session: ctx.dragSessionId, status: "can-drop" });
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!ctx.getPayload()) {
      if (onDropFiles && hasDraggedFiles(e)) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        setDropState((prev) =>
          prev.session === ctx.dragSessionId && prev.status === "can-drop"
            ? prev
            : { session: ctx.dragSessionId, status: "can-drop" },
        );
      }
      return;
    }
    e.preventDefault();
    if (e.target === e.currentTarget) {
      ctx.updatePayload({
        toItem: undefined,
        insertPosition: undefined,
      });
    }
    const allowed = evaluateCanDrop(e);
    e.dataTransfer.dropEffect = allowed ? "move" : "none";
    const nextStatus = allowed ? "can-drop" : "no-drop";
    setDropState((prev) =>
      prev.session === ctx.dragSessionId && prev.status === nextStatus
        ? prev
        : { session: ctx.dragSessionId, status: nextStatus },
    );
  };

  const handleDragLeave = () => {
    dragDepthRef.current = Math.max(dragDepthRef.current - 1, 0);
    if (dragDepthRef.current === 0) {
      setDropState({ session: -1, status: null });
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setDropState({ session: -1, status: null });

    const payload = ctx.updatePayload({
      toZone: zoneRef,
      toItem: undefined,
      insertPosition: undefined,
      dataTransfer: e.dataTransfer,
    });
    if (payload) {
      const canDrop = ctx.callbacksRef.current.canDrop;
      const allowed = canDrop ? canDrop(payload) : true;
      if (allowed) {
        ctx.callbacksRef.current.onDrop?.(payload);
      }
      ctx.endDragSession();
      return;
    }

    if (onDropFiles && e.dataTransfer.files.length > 0) {
      onDropFiles(Array.from(e.dataTransfer.files));
    }
  };

  const classes = [
    "dx-dropzone",
    "dx-dropzone--zone",
    tone !== "default" ? `dx-dropzone--tone-${tone}` : "",
    activeDropStatus === "can-drop" ? "dx-can-drop" : "",
    activeDropStatus === "no-drop" ? "dx-no-drop" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role="list"
      className={classes}
      style={style}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
      {renderedItems.length > 0
        ? renderedItems
        : emptyContent
          ? <div className="dx-dropzone__empty">{emptyContent}</div>
          : null}
      {footer}
    </div>
  );
}
