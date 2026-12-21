import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

const INTERACTIVE_HEADER_SELECTOR = "button, a, input, select, textarea, [role='button']";

export interface TileLayoutItem {
  id: string;
  title?: ReactNode;
  /** Material Symbols icon name or custom ReactNode displayed before the title. */
  icon?: string | ReactNode;
  /** Optional custom icon color. */
  iconColor?: string;
  /** Custom header template replacing the default icon + title header. */
  headerTemplate?: ReactNode | ((item: TileLayoutItem) => ReactNode);
  /** 1-based starting column in the 2D grid. */
  col?: number;
  /** 1-based starting row in the 2D grid. */
  row?: number;
  /** Number of columns the tile spans. Defaults to 1. */
  colSpan?: number;
  /** Number of rows the tile spans. Defaults to 1. */
  rowSpan?: number;
  /** When false, the tile is hidden and excluded from collision checks. Defaults to true. */
  visible?: boolean;
  content: ReactNode;
}

export interface TileLayoutChangeEvent {
  /** Full updated items array with the moved/resized tile's new coordinates and spans. */
  items: TileLayoutItem[];
  /** The affected tile with its updated coordinates/spans. */
  item: TileLayoutItem;
  /** Interaction type that triggered the change. */
  type: "move" | "resize";
}

export interface TileLayoutProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TileLayoutItem[];
  /** Number of grid columns. Defaults to 4. */
  columns?: number;
  /** Fixed row count. When 0 or omitted, rows grow automatically to fit tiles. */
  rows?: number;
  /** Height of a single row in pixels. Defaults to 140. */
  rowHeight?: number;
  /** Gap between grid cells in pixels. Defaults to 12. */
  gap?: number;
  /** Enables interactive 2D moving and resizing of tiles. Defaults to false. */
  editMode?: boolean;
  /** Allows moving tiles by dragging their header while in `editMode`. Defaults to true. */
  allowMove?: boolean;
  /** Allows resizing tiles from their bottom-right handle while in `editMode`. Defaults to true. */
  allowResize?: boolean;
  /**
   * Allows tiles to overlap while moving or resizing in `editMode`.
   * When false, moves/resizes intersecting another visible tile are blocked
   * (with independent X/Y axis sliding; already-overlapping tiles can still be dragged apart).
   * Defaults to true.
   */
  allowOverlap?: boolean;
  /** Renders a dashed background gridline guide. Defaults to false. */
  showGrid?: boolean;
  /** Unified callback raised after a tile is moved or resized in `editMode`. */
  onChange?: (event: TileLayoutChangeEvent) => void;
  /** Legacy HTML5 drag-to-reorder mode (swaps array order). Defaults to false. */
  reorderable?: boolean;
  /** Legacy callback for `reorderable` array swaps. */
  onReorder?: (nextItems: TileLayoutItem[]) => void;
  /** Accessible label for tile resize handles. Defaults to "Resize tile". */
  resizeAriaLabel?: string;
}

interface TileRect {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

interface ActiveDragState {
  id: string;
  isResize: boolean;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startRect: TileRect;
  currentRect: TileRect;
  strideX: number;
  strideY: number;
  initialOverlaps: Set<string>;
}

function rectsIntersect(a: TileRect, b: TileRect): boolean {
  return (
    a.col < b.col + b.colSpan &&
    b.col < a.col + a.colSpan &&
    a.row < b.row + b.rowSpan &&
    b.row < a.row + a.rowSpan
  );
}

function resolveTileRects(
  items: TileLayoutItem[],
  columns: number,
  rows: number,
): Map<string, TileRect> {
  const safeCols = Math.max(1, columns);
  const placed: TileRect[] = [];
  const map = new Map<string, TileRect>();

  // First pass: place items with explicit col & row
  for (const item of items) {
    if (item.visible === false) continue;
    if (item.col !== undefined && item.row !== undefined) {
      const colSpan = Math.max(1, Math.min(item.colSpan ?? 1, safeCols));
      const col = Math.max(1, Math.min(item.col, safeCols - colSpan + 1));
      const rowSpan =
        rows > 0 ? Math.max(1, Math.min(item.rowSpan ?? 1, rows)) : Math.max(1, item.rowSpan ?? 1);
      const row = rows > 0 ? Math.max(1, Math.min(item.row, rows - rowSpan + 1)) : Math.max(1, item.row);
      const rect: TileRect = { col, row, colSpan, rowSpan };
      map.set(item.id, rect);
      placed.push(rect);
    }
  }

  // Second pass: auto-pack items without explicit coordinates
  for (const item of items) {
    if (item.visible === false || map.has(item.id)) continue;
    const colSpan = Math.max(1, Math.min(item.colSpan ?? 1, safeCols));
    const rowSpan =
      rows > 0 ? Math.max(1, Math.min(item.rowSpan ?? 1, rows)) : Math.max(1, item.rowSpan ?? 1);

    let found: TileRect | null = null;
    const maxStartRow = rows > 0 ? Math.max(1, rows - rowSpan + 1) : 500;
    const startRowMin = item.row !== undefined ? Math.max(1, item.row) : 1;

    for (let r = startRowMin; r <= maxStartRow && !found; r++) {
      const cMin = item.col !== undefined ? Math.max(1, Math.min(item.col, safeCols - colSpan + 1)) : 1;
      const cMax = item.col !== undefined ? cMin : safeCols - colSpan + 1;
      for (let c = cMin; c <= cMax; c++) {
        const candidate: TileRect = { col: c, row: r, colSpan, rowSpan };
        if (!placed.some((p) => rectsIntersect(candidate, p))) {
          found = candidate;
          break;
        }
      }
    }

    const rect: TileRect = found ?? {
      col: Math.max(1, Math.min(item.col ?? 1, safeCols - colSpan + 1)),
      row: Math.max(1, item.row ?? 1),
      colSpan,
      rowSpan,
    };
    map.set(item.id, rect);
    placed.push(rect);
  }

  return map;
}

export function TileLayout({
  items,
  columns = 4,
  rows = 0,
  rowHeight = 140,
  gap = 12,
  editMode = false,
  allowMove = true,
  allowResize = true,
  allowOverlap = true,
  showGrid = false,
  onChange,
  reorderable = false,
  onReorder,
  resizeAriaLabel = "Resize tile",
  className = "",
  style,
  ...rest
}: TileLayoutProps) {
  const safeColumns = Math.max(1, columns);
  const canMove = editMode && allowMove;
  const canResize = editMode && allowResize;

  const hasExplicitCoords = items.some((i) => i.col !== undefined || i.row !== undefined);
  const use2DPlacement = hasExplicitCoords || editMode || showGrid;

  const [reorderDragId, setReorderDragId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDragState | null>(null);
  const activeDragRef = useRef<ActiveDragState | null>(null);
  const cellsRef = useRef<HTMLDivElement | null>(null);

  const visibleItems = useMemo(() => items.filter((item) => item.visible !== false), [items]);

  const resolvedRects = useMemo(
    () => (use2DPlacement ? resolveTileRects(items, safeColumns, rows) : new Map<string, TileRect>()),
    [items, safeColumns, rows, use2DPlacement],
  );

  const getEffectiveRect = useCallback(
    (id: string): TileRect => {
      if (activeDrag && activeDrag.id === id) {
        return activeDrag.currentRect;
      }
      return resolvedRects.get(id) ?? { col: 1, row: 1, colSpan: 1, rowSpan: 1 };
    },
    [activeDrag, resolvedRects],
  );

  const isBlocked = useCallback(
    (
      activeId: string,
      candidate: TileRect,
      initialOverlaps: Set<string>,
    ): boolean => {
      if (allowOverlap) return false;
      for (const other of visibleItems) {
        if (other.id === activeId || initialOverlaps.has(other.id)) continue;
        const otherRect = resolvedRects.get(other.id);
        if (otherRect && rectsIntersect(candidate, otherRect)) {
          return true;
        }
      }
      return false;
    },
    [allowOverlap, visibleItems, resolvedRects],
  );

  const commitTileChange = useCallback(
    (id: string, nextRect: TileRect, type: "move" | "resize") => {
      if (!onChange) return;
      let changedItem: TileLayoutItem | null = null;
      const nextItems = items.map((it) => {
        if (it.id === id) {
          changedItem = {
            ...it,
            col: nextRect.col,
            row: nextRect.row,
            colSpan: nextRect.colSpan,
            rowSpan: nextRect.rowSpan,
          };
          return changedItem;
        }
        if (it.visible !== false && (it.col === undefined || it.row === undefined)) {
          const resolved = resolvedRects.get(it.id);
          if (resolved) {
            return {
              ...it,
              col: resolved.col,
              row: resolved.row,
              colSpan: resolved.colSpan,
              rowSpan: resolved.rowSpan,
            };
          }
        }
        return it;
      });
      if (changedItem) {
        onChange({ items: nextItems, item: changedItem, type });
      }
    },
    [items, onChange, resolvedRects],
  );

  const startPointerInteraction = (
    item: TileLayoutItem,
    e: ReactPointerEvent<HTMLElement>,
    isResize: boolean,
  ) => {
    if (e.button !== 0) return;
    if (!isResize && (e.target as HTMLElement | null)?.closest(INTERACTIVE_HEADER_SELECTOR)) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();

    const startRect = resolvedRects.get(item.id) ?? {
      col: item.col ?? 1,
      row: item.row ?? 1,
      colSpan: item.colSpan ?? 1,
      rowSpan: item.rowSpan ?? 1,
    };

    const initialOverlaps = new Set<string>();
    if (!allowOverlap) {
      for (const other of visibleItems) {
        if (other.id === item.id) continue;
        const otherRect = resolvedRects.get(other.id);
        if (otherRect && rectsIntersect(startRect, otherRect)) {
          initialOverlaps.add(other.id);
        }
      }
    }

    const containerRect = cellsRef.current?.getBoundingClientRect();
    const fallbackWidth = safeColumns * 160 + (safeColumns - 1) * gap;
    const widthPx = containerRect && containerRect.width > 0 ? containerRect.width : fallbackWidth;
    const cellWidth = (widthPx - (safeColumns - 1) * gap) / safeColumns;
    const strideX = Math.max(1, cellWidth + gap);
    const strideY = Math.max(1, rowHeight + gap);

    const dragState: ActiveDragState = {
      id: item.id,
      isResize,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startRect,
      currentRect: startRect,
      strideX,
      strideY,
      initialOverlaps,
    };
    activeDragRef.current = dragState;
    setActiveDrag(dragState);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore in synthetic environments without pointer capture
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const drag = activeDragRef.current;
    if (!drag) return;

    const colDelta = Math.round((e.clientX - drag.startClientX) / drag.strideX);
    const rowDelta = Math.round((e.clientY - drag.startClientY) / drag.strideY);

    let nextRect: TileRect;

    if (drag.isResize) {
      const maxColSpan = Math.max(1, safeColumns - drag.currentRect.col + 1);
      const maxRowSpan = rows > 0 ? Math.max(1, rows - drag.currentRect.row + 1) : Number.MAX_SAFE_INTEGER;
      let colSpan = Math.max(1, Math.min(drag.startRect.colSpan + colDelta, maxColSpan));
      let rowSpan = Math.max(1, Math.min(drag.startRect.rowSpan + rowDelta, maxRowSpan));

      if (colSpan === drag.currentRect.colSpan && rowSpan === drag.currentRect.rowSpan) {
        return;
      }

      const candidate: TileRect = {
        col: drag.currentRect.col,
        row: drag.currentRect.row,
        colSpan,
        rowSpan,
      };
      if (isBlocked(drag.id, candidate, drag.initialOverlaps)) {
        const xOnly: TileRect = { ...candidate, rowSpan: drag.currentRect.rowSpan };
        const yOnly: TileRect = { ...candidate, colSpan: drag.currentRect.colSpan };
        if (!isBlocked(drag.id, xOnly, drag.initialOverlaps)) {
          rowSpan = drag.currentRect.rowSpan;
        } else if (!isBlocked(drag.id, yOnly, drag.initialOverlaps)) {
          colSpan = drag.currentRect.colSpan;
        } else {
          return;
        }
      }
      nextRect = {
        col: drag.currentRect.col,
        row: drag.currentRect.row,
        colSpan,
        rowSpan,
      };
    } else {
      const maxCol = Math.max(1, safeColumns - drag.currentRect.colSpan + 1);
      const maxRow =
        rows > 0 ? Math.max(1, rows - drag.currentRect.rowSpan + 1) : Number.MAX_SAFE_INTEGER;
      let col = Math.max(1, Math.min(drag.startRect.col + colDelta, maxCol));
      let row = Math.max(1, Math.min(drag.startRect.row + rowDelta, maxRow));

      if (col === drag.currentRect.col && row === drag.currentRect.row) {
        return;
      }

      const candidate: TileRect = {
        col,
        row,
        colSpan: drag.currentRect.colSpan,
        rowSpan: drag.currentRect.rowSpan,
      };
      if (isBlocked(drag.id, candidate, drag.initialOverlaps)) {
        const xOnly: TileRect = { ...candidate, row: drag.currentRect.row };
        const yOnly: TileRect = { ...candidate, col: drag.currentRect.col };
        if (!isBlocked(drag.id, xOnly, drag.initialOverlaps)) {
          row = drag.currentRect.row;
        } else if (!isBlocked(drag.id, yOnly, drag.initialOverlaps)) {
          col = drag.currentRect.col;
        } else {
          return;
        }
      }
      nextRect = {
        col,
        row,
        colSpan: drag.currentRect.colSpan,
        rowSpan: drag.currentRect.rowSpan,
      };
    }

    if (
      nextRect.col === drag.currentRect.col &&
      nextRect.row === drag.currentRect.row &&
      nextRect.colSpan === drag.currentRect.colSpan &&
      nextRect.rowSpan === drag.currentRect.rowSpan
    ) {
      return;
    }

    const updated: ActiveDragState = { ...drag, currentRect: nextRect };
    activeDragRef.current = updated;
    setActiveDrag(updated);
  };

  const finishPointerInteraction = (e: ReactPointerEvent<HTMLElement>) => {
    const drag = activeDragRef.current;
    if (!drag) return;

    try {
      if (e.currentTarget.hasPointerCapture(drag.pointerId)) {
        e.currentTarget.releasePointerCapture(drag.pointerId);
      }
    } catch {
      // Ignore
    }

    activeDragRef.current = null;
    setActiveDrag(null);

    const changed =
      drag.currentRect.col !== drag.startRect.col ||
      drag.currentRect.row !== drag.startRect.row ||
      drag.currentRect.colSpan !== drag.startRect.colSpan ||
      drag.currentRect.rowSpan !== drag.startRect.rowSpan;

    if (changed) {
      commitTileChange(drag.id, drag.currentRect, drag.isResize ? "resize" : "move");
    }
  };

  const handleResizeKeyDown = (item: TileLayoutItem, e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!canResize) return;
    let dCol = 0;
    let dRow = 0;
    if (e.key === "ArrowRight") dCol = 1;
    else if (e.key === "ArrowLeft") dCol = -1;
    else if (e.key === "ArrowDown") dRow = 1;
    else if (e.key === "ArrowUp") dRow = -1;
    else return;

    e.preventDefault();
    const current = getEffectiveRect(item.id);
    const maxColSpan = Math.max(1, safeColumns - current.col + 1);
    const maxRowSpan = rows > 0 ? Math.max(1, rows - current.row + 1) : Number.MAX_SAFE_INTEGER;
    const nextRect: TileRect = {
      col: current.col,
      row: current.row,
      colSpan: Math.max(1, Math.min(current.colSpan + dCol, maxColSpan)),
      rowSpan: Math.max(1, Math.min(current.rowSpan + dRow, maxRowSpan)),
    };
    if (nextRect.colSpan === current.colSpan && nextRect.rowSpan === current.rowSpan) return;

    const initialOverlaps = new Set<string>();
    if (!allowOverlap) {
      for (const other of visibleItems) {
        if (other.id === item.id) continue;
        const otherRect = resolvedRects.get(other.id);
        if (otherRect && rectsIntersect(current, otherRect)) {
          initialOverlaps.add(other.id);
        }
      }
    }
    if (isBlocked(item.id, nextRect, initialOverlaps)) return;

    commitTileChange(item.id, nextRect, "resize");
  };

  const handleLegacyDrop = (targetId: string) => {
    if (!reorderDragId || reorderDragId === targetId || !onReorder) return;
    const fromIdx = items.findIndex((i) => i.id === reorderDragId);
    const toIdx = items.findIndex((i) => i.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...items];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorder(next);
    setReorderDragId(null);
  };

  const overlayRows = useMemo(() => {
    if (!showGrid) return 0;
    if (rows > 0) return rows;
    let maxRow = 1;
    for (const item of visibleItems) {
      const rect = getEffectiveRect(item.id);
      maxRow = Math.max(maxRow, rect.row + rect.rowSpan - 1);
    }
    return maxRow;
  }, [showGrid, rows, visibleItems, getEffectiveRect]);

  const gridTrackStyle: CSSProperties = {
    gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))`,
    ...(rows > 0
      ? { gridTemplateRows: `repeat(${rows}, ${rowHeight}px)` }
      : { gridAutoRows: `${rowHeight}px` }),
    gap,
  };

  const rootClasses = [
    "ui-tile-layout",
    editMode ? "ui-tile-layout--edit" : "",
    activeDrag ? "ui-tile-layout--interacting" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const useLegacyReorder = !editMode && reorderable;

  return (
    <div
      ref={cellsRef}
      className={rootClasses}
      style={{
        ...gridTrackStyle,
        ...style,
      }}
      {...rest}
    >
      {showGrid && overlayRows > 0 ? (
        <div
          className="ui-tile-layout__grid-overlay"
          aria-hidden="true"
          style={gridTrackStyle}
        >
          {Array.from({ length: overlayRows * safeColumns }, (_, idx) => {
            const r = Math.floor(idx / safeColumns) + 1;
            const c = (idx % safeColumns) + 1;
            return (
              <div
                key={`${r}-${c}`}
                className="ui-tile-layout__grid-cell"
                style={{ gridColumn: c, gridRow: r }}
              />
            );
          })}
        </div>
      ) : null}

      {visibleItems.map((item) => {
        const isDraggingThis = activeDrag?.id === item.id;
        const rect = use2DPlacement ? getEffectiveRect(item.id) : null;

        const tileStyle: CSSProperties = rect
          ? {
              gridColumn: `${rect.col} / span ${rect.colSpan}`,
              gridRow: `${rect.row} / span ${rect.rowSpan}`,
            }
          : {
              gridColumn: item.colSpan ? `span ${Math.min(item.colSpan, safeColumns)}` : undefined,
              gridRow: item.rowSpan ? `span ${item.rowSpan}` : undefined,
            };

        const showHeader =
          canMove ||
          item.headerTemplate !== undefined ||
          item.title !== undefined ||
          item.icon !== undefined;

        const renderedHeaderTemplate =
          item.headerTemplate !== undefined
            ? typeof item.headerTemplate === "function"
              ? item.headerTemplate(item)
              : item.headerTemplate
            : null;

        const iconNode = renderIcon(item.icon, { size: 16, color: item.iconColor });

        const tileClasses = [
          "ui-tile-layout__tile",
          useLegacyReorder ? "ui-tile-layout__tile--draggable" : "",
          canMove ? "ui-tile-layout__tile--movable" : "",
          canResize ? "ui-tile-layout__tile--resizable" : "",
          isDraggingThis ? "ui-tile-layout__tile--active" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <section
            key={item.id}
            data-tile-id={item.id}
            data-col={rect?.col}
            data-row={rect?.row}
            data-col-span={rect?.colSpan ?? item.colSpan ?? 1}
            data-row-span={rect?.rowSpan ?? item.rowSpan ?? 1}
            draggable={useLegacyReorder}
            onDragStart={
              useLegacyReorder
                ? (e) => {
                    e.dataTransfer.effectAllowed = "move";
                    try {
                      e.dataTransfer.setData("text/plain", item.id);
                    } catch {
                      // Ignore in synthetic drag environments
                    }
                    setReorderDragId(item.id);
                  }
                : undefined
            }
            onDragOver={useLegacyReorder ? (e) => e.preventDefault() : undefined}
            onDrop={
              useLegacyReorder
                ? (e) => {
                    e.preventDefault();
                    handleLegacyDrop(item.id);
                  }
                : undefined
            }
            onDragEnd={useLegacyReorder ? () => setReorderDragId(null) : undefined}
            className={tileClasses}
            style={tileStyle}
          >
            {showHeader ? (
              <div
                className={`ui-tile-layout__header ${
                  canMove ? "ui-tile-layout__header--movable" : ""
                }`.trim()}
                onPointerDown={canMove ? (e) => startPointerInteraction(item, e, false) : undefined}
                onPointerMove={canMove ? handlePointerMove : undefined}
                onPointerUp={canMove ? finishPointerInteraction : undefined}
                onPointerCancel={canMove ? finishPointerInteraction : undefined}
              >
                {renderedHeaderTemplate !== null ? (
                  renderedHeaderTemplate
                ) : (
                  <>
                    {canMove ? (
                      <span className="ui-tile-layout__drag-handle" aria-hidden="true">
                        <Icon name="drag_indicator" size={16} />
                      </span>
                    ) : null}
                    {iconNode ? <span className="ui-tile-layout__icon">{iconNode}</span> : null}
                    {item.title ? <span className="ui-tile-layout__title">{item.title}</span> : null}
                  </>
                )}
              </div>
            ) : null}
            <div className="ui-tile-layout__body">{item.content}</div>
            {canResize ? (
              <div
                role="separator"
                tabIndex={0}
                aria-orientation="horizontal"
                aria-valuenow={rect?.colSpan ?? item.colSpan ?? 1}
                aria-valuemin={1}
                aria-valuemax={safeColumns}
                aria-label={
                  typeof item.title === "string"
                    ? `${resizeAriaLabel}: ${item.title}`
                    : resizeAriaLabel
                }
                className="ui-tile-layout__resize-handle"
                onPointerDown={(e) => startPointerInteraction(item, e, true)}
                onPointerMove={handlePointerMove}
                onPointerUp={finishPointerInteraction}
                onPointerCancel={finishPointerInteraction}
                onKeyDown={(e) => handleResizeKeyDown(item, e)}
              />
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
