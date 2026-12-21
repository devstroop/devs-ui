import { Fragment, useEffect, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { EmptyState } from "../feedback/EmptyState.js";
import { ProgressBarCircular } from "../feedback/ProgressBarCircular.js";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";
import { Pager } from "./Pager.js";

export type DataGridSortValue = string | number | boolean | Date | null | undefined;

export interface DataGridSortDescriptor {
  key: string;
  dir: "asc" | "desc";
}

export interface DataGridColumn<T> {
  key: string;
  header: ReactNode;
  headerTooltip?: string;
  sortable?: boolean;
  filterable?: boolean;
  filterLabel?: string;
  filterValue?: (row: T) => string;
  filterRender?: (value: string, onChange: (value: string) => void) => ReactNode;
  visible?: boolean;
  resizable?: boolean;
  pinned?: "left" | "right";
  exportable?: boolean;
  exportValue?: (row: T) => string | number | boolean | Date | null | undefined;
  editable?: boolean;
  renderEdit?: (row: T, value: unknown, onChange: (value: unknown) => void) => ReactNode;
  width?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
  footer?: ReactNode;
  sortValue?: (row: T) => DataGridSortValue;
  render: (row: T) => ReactNode;
}

export interface DataGridProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  rows: T[];
  columns: DataGridColumn<T>[];
  getRowKey: (row: T, index: number) => string;
  header?: ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  paginated?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  density?: "default" | "compact";
  striped?: boolean;
  gridLines?: "horizontal" | "vertical" | "both" | "none";
  maxHeight?: number | string;
  loading?: boolean;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  allowRowSelectOnClick?: boolean;
  onRowClick?: (row: T) => void;
  allowColumnResize?: boolean;
  allowColumnReorder?: boolean;
  onColumnOrderChange?: (columnKeys: string[]) => void;
  allowColumnPicking?: boolean;
  allowMultiColumnSorting?: boolean;
  expandable?: boolean;
  renderExpandedRow?: (row: T) => ReactNode;
  expandedKeys?: string[];
  onExpandedKeysChange?: (keys: string[]) => void;
  groupBy?: string;
  renderGroupHeader?: (groupKey: string, groupRows: T[]) => ReactNode;
  editable?: boolean;
  onRowSave?: (row: T, updatedValues: Record<string, unknown>) => void;
  onRowCancel?: (row: T) => void;
  virtualize?: boolean;
  rowHeight?: number;
  overscan?: number;
  exportable?: boolean;
  exportFilename?: string;
  exportLabel?: string;
  onExportCsv?: (csv: string, rows: T[]) => void;
  emptyLabel?: string;
  emptyContent?: ReactNode;
  ariaLabel?: string;
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let raw = value instanceof Date ? value.toISOString() : String(value);
  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const rest = raw.slice(leading.length);
  const firstSignificant = rest.charAt(0);
  let dangerous = false;
  if (firstSignificant === "=" || firstSignificant === "@") {
    dangerous = true;
  } else if (firstSignificant === "+" || firstSignificant === "-") {
    const afterOp = rest.slice(1);
    const isPlainNumber =
      /^\d+(\.\d+)?([eE][+-]?\d+)?$/.test(afterOp) ||
      /^\.\d+([eE][+-]?\d+)?$/.test(afterOp);
    if (!isPlainNumber) dangerous = true;
  }
  if (dangerous) {
    raw = `'${raw}`;
  }
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function formatDataGridCsv<T>(rows: T[], columns: DataGridColumn<T>[]): string {
  const exportCols = columns.filter((col) => col.exportable !== false);
  const headerLine = exportCols
    .map((col) => escapeCsvCell(typeof col.header === "string" ? col.header : col.key))
    .join(",");
  const bodyLines = rows.map((row) =>
    exportCols
      .map((col) => {
        const val = col.exportValue
          ? col.exportValue(row)
          : col.filterValue
            ? col.filterValue(row)
            : col.sortValue
              ? col.sortValue(row)
              : (row as Record<string, unknown>)[col.key];
        return escapeCsvCell(val);
      })
      .join(","),
  );
  return [headerLine, ...bodyLines].join("\r\n");
}

function compareSortValues(a: unknown, b: unknown): number {
  const aNull = a === null || a === undefined || a === "";
  const bNull = b === null || b === undefined || b === "";
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;

  if (typeof a === "number" && typeof b === "number" && !Number.isNaN(a) && !Number.isNaN(b)) {
    return a - b;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      "button, a, input, select, textarea, label, [role='button'], [role='link'], [role='menuitem'], [contenteditable]:not([contenteditable='false']), [tabindex]:not([tabindex='-1'])",
    ),
  );
}

function matchesDefaultSearch(row: unknown, query: string): boolean {
  if (row === null || row === undefined) return false;
  if (typeof row !== "object") return String(row).toLowerCase().includes(query);
  for (const val of Object.values(row as Record<string, unknown>)) {
    if (val === null || val === undefined) continue;
    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      if (String(val).toLowerCase().includes(query)) return true;
    } else if (val instanceof Date) {
      if (val.toISOString().toLowerCase().includes(query)) return true;
    }
  }
  return false;
}

const DATA_GRID_EXPAND_COL_WIDTH = 34;
const DATA_GRID_SELECT_COL_WIDTH = 36;
const DATA_GRID_ACTIONS_COL_WIDTH = 120;

function getRootFontSize(): number {
  if (typeof document !== "undefined" && document.documentElement) {
    const computed =
      typeof getComputedStyle === "function"
        ? getComputedStyle(document.documentElement).fontSize
        : "";
    const parsed = Number.parseFloat(computed);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return 16;
}

function parseDataGridPx(v?: number | string): number | undefined {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return undefined;
  const m = v.trim().match(/^(\d+(?:\.\d+)?)(px|rem|em)?$/);
  if (!m) return undefined;
  const num = Number.parseFloat(m[1]);
  const unit = m[2] ?? "px";
  if (unit === "rem" || unit === "em") return num * getRootFontSize();
  return num;
}

export function DataGrid<T>({
  rows,
  columns,
  getRowKey,
  header,
  searchable = false,
  searchPlaceholder = "Filter rows…",
  searchFilter,
  paginated = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50],
  density = "default",
  striped = false,
  gridLines = "horizontal",
  maxHeight,
  loading = false,
  selectionMode = "none",
  selectedKeys,
  onSelectionChange,
  allowRowSelectOnClick = false,
  onRowClick,
  allowColumnResize = false,
  allowColumnReorder = false,
  onColumnOrderChange,
  allowColumnPicking = false,
  allowMultiColumnSorting = false,
  expandable = false,
  renderExpandedRow,
  expandedKeys: controlledExpandedKeys,
  onExpandedKeysChange,
  groupBy,
  renderGroupHeader,
  editable = false,
  onRowSave,
  onRowCancel,
  virtualize = false,
  rowHeight = 40,
  overscan = 5,
  exportable = false,
  exportFilename = "export.csv",
  exportLabel = "Export CSV",
  onExportCsv,
  emptyLabel = "No matching records",
  emptyContent,
  ariaLabel,
  className = "",
  style,
  ...rest
}: DataGridProps<T>) {
  const [query, setQuery] = useState("");
  const [colFilters, setColFilters] = useState<Record<string, string>>({});
  const [sorts, setSorts] = useState<DataGridSortDescriptor[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const [internalExpanded, setInternalExpanded] = useState<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
  const [columnOrder, setColumnOrder] = useState<string[]>(() => columns.map((c) => c.key));
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.visible === false).map((c) => c.key)),
  );
  const [colWidths, setColWidths] = useState<Record<string, number>>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragColKey, setDragColKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, unknown>>({});
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(400);

  const selectAllRef = useRef<HTMLInputElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  const prevColVisibleRef = useRef<Map<string, boolean | undefined>>(
    new Map(columns.map((c) => [c.key, c.visible])),
  );

  useEffect(() => () => {
    resizeCleanupRef.current?.();
  }, []);

  useEffect(() => {
    setPageSize(initialPageSize);
  }, [initialPageSize]);

  useEffect(() => {
    setColumnOrder((prev) => {
      const incoming = columns.map((c) => c.key);
      const kept = prev.filter((k) => incoming.includes(k));
      const added = incoming.filter((k) => !kept.includes(k));
      return [...kept, ...added];
    });
    setHiddenCols((prev) => {
      const prevVisible = prevColVisibleRef.current;
      const nextVisible = new Map<string, boolean | undefined>();
      const next = new Set<string>();
      for (const col of columns) {
        nextVisible.set(col.key, col.visible);
        if (!prevVisible.has(col.key)) {
          if (col.visible === false) next.add(col.key);
        } else if (prevVisible.get(col.key) !== col.visible) {
          if (col.visible === false) next.add(col.key);
        } else if (prev.has(col.key)) {
          next.add(col.key);
        }
      }
      prevColVisibleRef.current = nextVisible;
      if (next.size === prev.size && Array.from(next).every((k) => prev.has(k))) {
        return prev;
      }
      return next;
    });
  }, [columns]);

  useEffect(() => {
    if (!virtualize || !scrollWrapRef.current) return;
    const el = scrollWrapRef.current;
    const measure = () => {
      if (el.clientHeight > 0) setViewportHeight(el.clientHeight);
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [virtualize]);

  const orderedColumns = useMemo(() => {
    const colMap = new Map(columns.map((c) => [c.key, c]));
    return columnOrder
      .map((k) => colMap.get(k))
      .filter((c): c is DataGridColumn<T> => Boolean(c));
  }, [columns, columnOrder]);

  const visibleColumns = useMemo(
    () => orderedColumns.filter((c) => !hiddenCols.has(c.key)),
    [orderedColumns, hiddenCols],
  );

  const selected = selectedKeys ?? internalSelected;
  const expanded = controlledExpandedKeys ?? internalExpanded;
  const hasColumnFilters = visibleColumns.some((c) => c.filterable);
  const hasFooter = visibleColumns.some((c) => c.footer !== undefined);
  const showExpandCol = expandable && Boolean(renderExpandedRow);

  const pinMeta = useMemo(() => {
    const widths = new Map<string, number>();
    for (const col of visibleColumns) {
      const widthPx = parseDataGridPx(col.width);
      const minPx = parseDataGridPx(col.minWidth);
      const resolved = colWidths[col.key] ?? Math.max(widthPx ?? 140, minPx ?? 0);
      widths.set(col.key, resolved > 0 ? resolved : 140);
    }

    const leftOffsets = new Map<string, number>();
    let leftCursor = (showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0) + (selectionMode !== "none" ? DATA_GRID_SELECT_COL_WIDTH : 0);
    let lastLeftKey: string | null = null;
    for (const col of visibleColumns) {
      if (col.pinned === "left") {
        leftOffsets.set(col.key, leftCursor);
        leftCursor += widths.get(col.key) ?? 140;
        lastLeftKey = col.key;
      }
    }

    const rightOffsets = new Map<string, number>();
    let rightCursor = editable ? DATA_GRID_ACTIONS_COL_WIDTH : 0;
    let firstRightKey: string | null = null;
    for (let i = visibleColumns.length - 1; i >= 0; i -= 1) {
      const col = visibleColumns[i];
      if (col.pinned === "right") {
        rightOffsets.set(col.key, rightCursor);
        rightCursor += widths.get(col.key) ?? 140;
        firstRightKey = col.key;
      }
    }

    return { leftOffsets, rightOffsets, lastLeftKey, firstRightKey };
  }, [visibleColumns, colWidths, showExpandCol, selectionMode, editable]);

  const getPinnedCellProps = (col: DataGridColumn<T>) => {
    if (col.pinned === "left") {
      const isEdge = pinMeta.lastLeftKey === col.key;
      return {
        className: `ui-datagrid__cell--pinned-left ${isEdge ? "ui-datagrid__cell--pinned-left-edge" : ""}`.trim(),
        style: { insetInlineStart: pinMeta.leftOffsets.get(col.key) ?? 0 },
      };
    }
    if (col.pinned === "right") {
      const isEdge = pinMeta.firstRightKey === col.key;
      return {
        className: `ui-datagrid__cell--pinned-right ${isEdge ? "ui-datagrid__cell--pinned-right-edge" : ""}`.trim(),
        style: { insetInlineEnd: pinMeta.rightOffsets.get(col.key) ?? 0 },
      };
    }
    return { className: "", style: undefined };
  };

  const setSelected = (next: string[]) => {
    if (selectedKeys === undefined) setInternalSelected(next);
    onSelectionChange?.(next);
  };

  const setExpanded = (next: string[]) => {
    if (controlledExpandedKeys === undefined) setInternalExpanded(next);
    onExpandedKeysChange?.(next);
  };

  const toggleExpand = (key: string) => {
    setExpanded(
      expanded.includes(key) ? expanded.filter((k) => k !== key) : [...expanded, key],
    );
  };

  const toggleColumnVisibility = (key: string) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (orderedColumns.length - next.size > 1) next.add(key);
      return next;
    });
  };

  const getColBounds = (col: DataGridColumn<T>) => {
    const minW = Math.max(64, parseDataGridPx(col.minWidth) ?? 64);
    const maxW = Math.max(minW, parseDataGridPx(col.maxWidth) ?? 800);
    const fallbackW = Math.max(parseDataGridPx(col.width) ?? 140, parseDataGridPx(col.minWidth) ?? 0);
    return { minW, maxW, fallbackW };
  };

  const handleResizeStart = (col: DataGridColumn<T>, startX: number, thEl: HTMLElement | null) => {
    resizeCleanupRef.current?.();
    const { minW, maxW, fallbackW } = getColBounds(col);
    const initialWidth = colWidths[col.key] ?? thEl?.getBoundingClientRect().width ?? fallbackW;
    const onMove = (ev: PointerEvent) => {
      const nextWidth = Math.min(maxW, Math.max(minW, Math.round(initialWidth + (ev.clientX - startX))));
      setColWidths((prev) => ({ ...prev, [col.key]: nextWidth }));
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      if (resizeCleanupRef.current === cleanup) {
        resizeCleanupRef.current = null;
      }
    };
    resizeCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  };

  const handleResizeKeyDown = (
    col: DataGridColumn<T>,
    e: KeyboardEvent<HTMLSpanElement>,
    thEl: HTMLElement | null,
  ) => {
    const { minW, maxW, fallbackW } = getColBounds(col);
    const measured = thEl?.getBoundingClientRect().width;
    const current = Math.round(colWidths[col.key] ?? (measured && measured > 0 ? measured : fallbackW));
    const step = e.shiftKey ? 40 : 12;
    let next: number | null = null;
    if (e.key === "ArrowLeft") next = current - step;
    else if (e.key === "ArrowRight") next = current + step;
    else if (e.key === "Home") next = minW;
    else if (e.key === "End") next = maxW;
    if (next === null) return;
    e.preventDefault();
    e.stopPropagation();
    setColWidths((prev) => ({ ...prev, [col.key]: Math.min(maxW, Math.max(minW, next)) }));
  };

  const handleColumnDrop = (targetKey: string) => {
    if (!dragColKey || dragColKey === targetKey) return;
    const next = [...columnOrder];
    const fromIdx = next.indexOf(dragColKey);
    const toIdx = next.indexOf(targetKey);
    if (fromIdx >= 0 && toIdx >= 0) {
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      setColumnOrder(next);
      onColumnOrderChange?.(next);
    }
    setDragColKey(null);
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeColFilters = Object.entries(colFilters).filter(([, v]) => v.trim() !== "");

    return rows.filter((row) => {
      if (q) {
        const matchesSearch = searchFilter
          ? searchFilter(row, q)
          : matchesDefaultSearch(row, q);
        if (!matchesSearch) return false;
      }

      for (const [colKey, filterText] of activeColFilters) {
        const col = columns.find((c) => c.key === colKey);
        const raw = col?.filterValue
          ? col.filterValue(row)
          : String((row as Record<string, unknown>)[colKey] ?? "");
        if (!raw.toLowerCase().includes(filterText.trim().toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [rows, query, searchFilter, colFilters, columns]);

  const sortedRows = useMemo(() => {
    if (sorts.length === 0) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      for (const s of sorts) {
        const col = columns.find((c) => c.key === s.key);
        if (!col) continue;
        const av = col.sortValue
          ? col.sortValue(a)
          : (a as Record<string, unknown>)[col.key];
        const bv = col.sortValue
          ? col.sortValue(b)
          : (b as Record<string, unknown>)[col.key];
        const cmp = compareSortValues(av, bv);
        if (cmp !== 0) return s.dir === "asc" ? cmp : -cmp;
      }
      return 0;
    });
    return copy;
  }, [filteredRows, sorts, columns]);

  const effectivePaginated = paginated && !virtualize;
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / Math.max(1, pageSize)));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const pagedRows = effectivePaginated
    ? sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize)
    : sortedRows;

  const visibleKeys = useMemo(
    () =>
      pagedRows.map((row, idx) =>
        getRowKey(row, effectivePaginated ? (safePage - 1) * pageSize + idx : idx),
      ),
    [pagedRows, getRowKey, effectivePaginated, safePage, pageSize],
  );

  const allVisibleSelected =
    visibleKeys.length > 0 && visibleKeys.every((k) => selected.includes(k));
  const someVisibleSelected =
    !allVisibleSelected && visibleKeys.some((k) => selected.includes(k));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelected(selected.filter((k) => !visibleKeys.includes(k)));
    } else {
      setSelected(Array.from(new Set([...selected, ...visibleKeys])));
    }
  };

  const toggleSort = (key: string, multiEvent: boolean) => {
    const useMulti = allowMultiColumnSorting || multiEvent;
    setSorts((prev) => {
      const existingIdx = prev.findIndex((s) => s.key === key);
      if (!useMulti) {
        if (existingIdx < 0) return [{ key, dir: "asc" }];
        if (prev[existingIdx].dir === "asc") return [{ key, dir: "desc" }];
        return [];
      }
      if (existingIdx < 0) return [...prev, { key, dir: "asc" }];
      if (prev[existingIdx].dir === "asc") {
        return prev.map((s, i) => (i === existingIdx ? { ...s, dir: "desc" } : s));
      }
      return prev.filter((_, i) => i !== existingIdx);
    });
    setPage(1);
  };

  const toggleRow = (key: string) => {
    if (selectionMode === "none") return;
    if (selectionMode === "single") {
      setSelected(selected.includes(key) ? [] : [key]);
      return;
    }
    setSelected(
      selected.includes(key)
        ? selected.filter((k) => k !== key)
        : [...selected, key],
    );
  };

  const startEdit = (row: T, key: string) => {
    const snapshot: Record<string, unknown> = {};
    for (const col of visibleColumns) {
      if (col.editable !== false) {
        snapshot[col.key] = (row as Record<string, unknown>)[col.key];
      }
    }
    setEditingKey(key);
    setEditDraft(snapshot);
  };

  const saveEdit = (row: T) => {
    onRowSave?.(row, editDraft);
    setEditingKey(null);
    setEditDraft({});
  };

  const cancelEdit = (row: T) => {
    onRowCancel?.(row);
    setEditingKey(null);
    setEditDraft({});
  };

  const groupedEntries = useMemo(() => {
    if (!groupBy) return null;
    const col = columns.find((c) => c.key === groupBy);
    const map = new Map<string, Array<{ row: T; key: string }>>();
    pagedRows.forEach((row, idx) => {
      const raw = col?.sortValue
        ? col.sortValue(row)
        : (row as Record<string, unknown>)[groupBy];
      const gKey = raw === null || raw === undefined || raw === "" ? "(Empty)" : String(raw);
      const list = map.get(gKey);
      const entry = { row, key: visibleKeys[idx] };
      if (list) list.push(entry);
      else map.set(gKey, [entry]);
    });
    return Array.from(map.entries());
  }, [groupBy, columns, pagedRows, visibleKeys]);

  const totalColSpan =
    visibleColumns.length +
    (selectionMode !== "none" ? 1 : 0) +
    (showExpandCol ? 1 : 0) +
    (editable ? 1 : 0);

  const effectiveMaxHeight = maxHeight ?? (virtualize ? 400 : undefined);
  const useVirtualWindow = virtualize && !groupBy && pagedRows.length > 0;
  const startIdx = useVirtualWindow
    ? Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
    : 0;
  const visibleCount = useVirtualWindow
    ? Math.ceil(viewportHeight / rowHeight) + overscan * 2
    : pagedRows.length;
  const endIdx = useVirtualWindow
    ? Math.min(pagedRows.length, startIdx + visibleCount)
    : pagedRows.length;
  const topSpacerHeight = useVirtualWindow ? startIdx * rowHeight : 0;
  const bottomSpacerHeight = useVirtualWindow ? (pagedRows.length - endIdx) * rowHeight : 0;

  const gridClasses = [
    "ui-datagrid",
    density === "compact" ? "ui-datagrid--compact" : "",
    gridLines === "both" ? "ui-datagrid--lines-both" : "",
    gridLines === "vertical" ? "ui-datagrid--lines-vertical" : "",
    gridLines === "none" ? "ui-datagrid--lines-none" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const tableClasses = ["ui-table", striped ? "ui-table--striped" : ""].filter(Boolean).join(" ");
  const scrollClasses = [
    "ui-table-wrap",
    effectiveMaxHeight !== undefined ? "ui-datagrid__scroll--sticky" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedEmpty = emptyContent ?? <EmptyState title={emptyLabel} />;
  const rowClickable = Boolean(onRowClick) || (allowRowSelectOnClick && selectionMode !== "none");

  const renderDataRow = (row: T, key: string) => {
    const isSelected = selected.includes(key);
    const isExpanded = showExpandCol && expanded.includes(key);
    const isEditing = editable && editingKey === key;
    const rowClasses = [
      isSelected ? "ui-datagrid__row--selected" : "",
      rowClickable ? "ui-datagrid__row--clickable" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <Fragment key={key}>
        <tr
          className={rowClasses || undefined}
          style={useVirtualWindow ? { height: rowHeight } : undefined}
          aria-selected={selectionMode !== "none" ? isSelected : undefined}
          tabIndex={onRowClick || allowRowSelectOnClick ? 0 : undefined}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (allowRowSelectOnClick && selectionMode !== "none") {
                toggleRow(key);
              }
              onRowClick?.(row);
            }
          }}
          onClick={(e) => {
            if (isInteractiveTarget(e.target)) return;
            if (allowRowSelectOnClick && selectionMode !== "none") {
              toggleRow(key);
            }
            onRowClick?.(row);
          }}
        >
          {showExpandCol ? (
            <td
              className="ui-datagrid__expand-col ui-datagrid__cell--pinned-left"
              style={{ insetInlineStart: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="ui-datagrid__expand-btn"
                aria-expanded={isExpanded}
                aria-label={isExpanded ? "Collapse row" : "Expand row"}
                onClick={() => toggleExpand(key)}
              >
                {isExpanded ? <Icon name="keyboard_arrow_down" size={14} /> : <Icon name="chevron_right" size={14} />}
              </button>
            </td>
          ) : null}
          {selectionMode !== "none" ? (
            <td
              className="ui-datagrid__cell--pinned-left"
              style={{ insetInlineStart: showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type={selectionMode === "single" ? "radio" : "checkbox"}
                checked={isSelected}
                onChange={() => toggleRow(key)}
                aria-label={`Select row ${key}`}
              />
            </td>
          ) : null}
          {visibleColumns.map((col) => {
            const canEditCell = isEditing && col.editable !== false;
            const cellVal = editDraft[col.key];
            const pinned = getPinnedCellProps(col);
            return (
              <td
                key={col.key}
                className={`${col.className ?? ""} ${pinned.className}`.trim() || undefined}
                style={{
                  minWidth: col.minWidth,
                  maxWidth: col.maxWidth,
                  textAlign: col.align,
                  ...pinned.style,
                }}
              >
                {canEditCell ? (
                  col.renderEdit ? (
                    col.renderEdit(row, cellVal, (v) =>
                      setEditDraft((prev) => ({ ...prev, [col.key]: v })),
                    )
                  ) : (
                    <input
                      type="text"
                      value={String(cellVal ?? "")}
                      onChange={(e) =>
                        setEditDraft((prev) => ({ ...prev, [col.key]: e.target.value }))
                      }
                      aria-label={`Edit ${typeof col.header === "string" ? col.header : col.key}`}
                      className="ui-input ui-datagrid__edit-input"
                    />
                  )
                ) : (
                  col.render(row)
                )}
              </td>
            );
          })}
          {editable ? (
            <td
              className="ui-datagrid__actions-col ui-datagrid__cell--pinned-right"
              style={{ insetInlineEnd: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {isEditing ? (
                <div className="ui-datagrid__edit-actions">
                  <Button size="sm" variant="filled" severity="primary" onClick={() => saveEdit(row)}>
                    Save
                  </Button>
                  <Button size="sm" onClick={() => cancelEdit(row)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button size="sm" onClick={() => startEdit(row, key)}>
                  Edit
                </Button>
              )}
            </td>
          ) : null}
        </tr>
        {isExpanded && renderExpandedRow ? (
          <tr className="ui-datagrid__expanded-row">
            <td colSpan={totalColSpan}>{renderExpandedRow(row)}</td>
          </tr>
        ) : null}
      </Fragment>
    );
  };

  return (
    <div className={gridClasses} style={style} aria-busy={loading || undefined} {...rest}>
      {header ? <div className="ui-datagrid__header">{header}</div> : null}

      {searchable || allowColumnPicking || exportable ? (
        <div className="ui-filter-bar ui-datagrid__toolbar">
          {searchable ? (
            <div className="ui-search-field">
              <Icon name="search" size={15} />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="ui-search-field__input"
              />
            </div>
          ) : (
            <span />
          )}
          <div className="ui-datagrid__toolbar-actions">
            {exportable ? (
              <Button
                size="sm"
                onClick={() => {
                  const csv = formatDataGridCsv(sortedRows, visibleColumns);
                  if (onExportCsv) {
                    onExportCsv(csv, sortedRows);
                    return;
                  }
                  if (typeof document !== "undefined" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = exportFilename;
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    URL.revokeObjectURL(url);
                  }
                }}
              >
                <Icon name="download" size={14} />
                {exportLabel}
              </Button>
            ) : null}
            {allowColumnPicking ? (
              <div className="ui-datagrid__picker">
                <Button
                  size="sm"
                  aria-expanded={pickerOpen}
                  onClick={() => setPickerOpen((v) => !v)}
                >
                  <Icon name="view_column" size={14} />
                  Columns
                </Button>
                {pickerOpen ? (
                  <div className="ui-datagrid__picker-menu" role="group" aria-label="Columns">
                    {orderedColumns.map((col) => {
                      const checked = !hiddenCols.has(col.key);
                      const label = typeof col.header === "string" ? col.header : col.key;
                      return (
                        <label key={col.key} className="ui-datagrid__picker-item">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleColumnVisibility(col.key)}
                          />
                          <span>{label}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {pagedRows.length === 0 && !hasColumnFilters ? (
        resolvedEmpty
      ) : (
        <div
          ref={scrollWrapRef}
          className={scrollClasses}
          style={effectiveMaxHeight !== undefined ? { maxHeight: effectiveMaxHeight } : undefined}
          onScroll={virtualize ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
        >
          <table
            className={tableClasses}
            role={selectionMode !== "none" ? "grid" : undefined}
            aria-label={ariaLabel}
          >
            <thead>
              <tr>
                {showExpandCol ? (
                  <th
                    className="ui-datagrid__expand-col ui-datagrid__cell--pinned-left"
                    style={{ insetInlineStart: 0 }}
                  />
                ) : null}
                {selectionMode !== "none" ? (
                  <th
                    className="ui-datagrid__select-col ui-datagrid__cell--pinned-left"
                    style={{ insetInlineStart: showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0 }}
                  >
                    {selectionMode === "multiple" ? (
                      <input
                        ref={selectAllRef}
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAll}
                        aria-label="Select all visible rows"
                      />
                    ) : null}
                  </th>
                ) : null}
                {visibleColumns.map((col) => {
                  const sortIndex = sorts.findIndex((s) => s.key === col.key);
                  const activeSort = sortIndex >= 0 ? sorts[sortIndex] : null;
                  const isSorted = Boolean(activeSort);
                  const ariaSort = col.sortable
                    ? activeSort
                      ? activeSort.dir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                    : undefined;
                  const sortIconName = !activeSort
                    ? "unfold_more"
                    : activeSort.dir === "asc"
                      ? "arrow_upward"
                      : "arrow_downward";
                  const canResize = allowColumnResize && col.resizable !== false;
                  const pinned = getPinnedCellProps(col);

                  return (
                    <th
                      key={col.key}
                      aria-sort={ariaSort}
                      title={col.headerTooltip}
                      draggable={allowColumnReorder}
                      onDragStart={allowColumnReorder ? () => setDragColKey(col.key) : undefined}
                      onDragOver={allowColumnReorder ? (e) => e.preventDefault() : undefined}
                      onDrop={allowColumnReorder ? () => handleColumnDrop(col.key) : undefined}
                      className={`${col.headerClassName ?? ""} ${
                        allowColumnReorder ? "ui-datagrid__th--reorderable" : ""
                      } ${pinned.className}`.trim()}
                      style={{
                        width: colWidths[col.key] ?? col.width,
                        minWidth: col.minWidth,
                        maxWidth: col.maxWidth,
                        textAlign: col.align,
                        ...pinned.style,
                      }}
                    >
                      {col.sortable ? (
                        typeof col.header === "string" ? (
                          <button
                            type="button"
                            onClick={(e) => toggleSort(col.key, e.shiftKey)}
                            className="ui-datagrid__sort-btn"
                          >
                            <span>{col.header}</span>
                            <span
                              className={`ui-datagrid__sort-icon ${isSorted ? "ui-datagrid__sort-icon--active" : ""}`.trim()}
                            >
                              <Icon name={sortIconName} size={14} />
                              {sorts.length > 1 && isSorted ? (
                                <span className="ui-datagrid__sort-badge">{sortIndex + 1}</span>
                              ) : null}
                            </span>
                          </button>
                        ) : (
                          <span className="ui-datagrid__sort-btn">
                            <span>{col.header}</span>
                            <button
                              type="button"
                              aria-label={`Sort by ${col.filterLabel ?? col.key}`}
                              onClick={(e) => toggleSort(col.key, e.shiftKey)}
                              className={`ui-datagrid__sort-icon ${isSorted ? "ui-datagrid__sort-icon--active" : ""}`.trim()}
                            >
                              <Icon name={sortIconName} size={14} />
                              {sorts.length > 1 && isSorted ? (
                                <span className="ui-datagrid__sort-badge">{sortIndex + 1}</span>
                              ) : null}
                            </button>
                          </span>
                        )
                      ) : (
                        col.header
                      )}
                      {canResize ? (() => {
                        const { minW, maxW, fallbackW } = getColBounds(col);
                        const currentW = Math.round(colWidths[col.key] ?? fallbackW);
                        return (
                          <span
                            role="separator"
                            tabIndex={0}
                            aria-orientation="vertical"
                            aria-valuemin={minW}
                            aria-valuemax={maxW}
                            aria-valuenow={currentW}
                            aria-label={`Resize ${typeof col.header === "string" ? col.header : col.key} column`}
                            className="ui-datagrid__resizer"
                            onPointerDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleResizeStart(col, e.clientX, e.currentTarget.parentElement);
                            }}
                            onKeyDown={(e) => handleResizeKeyDown(col, e, e.currentTarget.parentElement)}
                          />
                        );
                      })() : null}
                    </th>
                  );
                })}
                {editable ? (
                  <th
                    className="ui-datagrid__actions-col ui-datagrid__cell--pinned-right"
                    style={{ insetInlineEnd: 0 }}
                  >
                    Actions
                  </th>
                ) : null}
              </tr>
              {hasColumnFilters ? (
                <tr className="ui-datagrid__filter-row">
                  {showExpandCol ? (
                    <th className="ui-datagrid__cell--pinned-left" style={{ insetInlineStart: 0 }} />
                  ) : null}
                  {selectionMode !== "none" ? (
                    <th
                      className="ui-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0 }}
                    />
                  ) : null}
                  {visibleColumns.map((col) => {
                    const label =
                      col.filterLabel ?? (typeof col.header === "string" ? col.header : col.key);
                    const value = colFilters[col.key] ?? "";
                    const handleChange = (val: string) => {
                      setColFilters((prev) => ({ ...prev, [col.key]: val }));
                      setPage(1);
                    };

                    const pinned = getPinnedCellProps(col);
                    return (
                      <th
                        key={`filter-${col.key}`}
                        className={pinned.className || undefined}
                        style={pinned.style}
                      >
                        {col.filterable ? (
                          col.filterRender ? (
                            col.filterRender(value, handleChange)
                          ) : (
                            <input
                              type="search"
                              value={value}
                              onChange={(e) => handleChange(e.target.value)}
                              placeholder={`Filter ${label}…`}
                              aria-label={`Filter ${label}`}
                              className="ui-input ui-datagrid__filter-input"
                            />
                          )
                        ) : null}
                      </th>
                    );
                  })}
                  {editable ? (
                    <th className="ui-datagrid__cell--pinned-right" style={{ insetInlineEnd: 0 }} />
                  ) : null}
                </tr>
              ) : null}
            </thead>
            <tbody>
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={totalColSpan}>{resolvedEmpty}</td>
                </tr>
              ) : groupedEntries ? (
                groupedEntries.map(([gKey, entries]) => {
                  const isCollapsed = collapsedGroups.has(gKey);
                  const groupRows = entries.map((e) => e.row);
                  return (
                    <Fragment key={`group-${gKey}`}>
                      <tr className="ui-datagrid__group-row">
                        <td colSpan={totalColSpan}>
                          <button
                            type="button"
                            className="ui-datagrid__group-toggle"
                            aria-expanded={!isCollapsed}
                            onClick={() =>
                              setCollapsedGroups((prev) => {
                                const next = new Set(prev);
                                if (next.has(gKey)) next.delete(gKey);
                                else next.add(gKey);
                                return next;
                              })
                            }
                          >
                            {isCollapsed ? <Icon name="chevron_right" size={14} /> : <Icon name="keyboard_arrow_down" size={14} />}
                            <span>
                              {renderGroupHeader ? renderGroupHeader(gKey, groupRows) : gKey}
                            </span>
                            <span className="ui-datagrid__group-count">{entries.length}</span>
                          </button>
                        </td>
                      </tr>
                      {!isCollapsed ? entries.map((e) => renderDataRow(e.row, e.key)) : null}
                    </Fragment>
                  );
                })
              ) : (
                <>
                  {topSpacerHeight > 0 ? (
                    <tr aria-hidden="true" className="ui-datagrid__spacer-row">
                      <td colSpan={totalColSpan} style={{ height: topSpacerHeight, padding: 0 }} />
                    </tr>
                  ) : null}
                  {pagedRows
                    .slice(startIdx, endIdx)
                    .map((row, sliceIdx) => renderDataRow(row, visibleKeys[startIdx + sliceIdx]))}
                  {bottomSpacerHeight > 0 ? (
                    <tr aria-hidden="true" className="ui-datagrid__spacer-row">
                      <td colSpan={totalColSpan} style={{ height: bottomSpacerHeight, padding: 0 }} />
                    </tr>
                  ) : null}
                </>
              )}
            </tbody>
            {hasFooter ? (
              <tfoot>
                <tr>
                  {showExpandCol ? (
                    <td className="ui-datagrid__cell--pinned-left" style={{ insetInlineStart: 0 }} />
                  ) : null}
                  {selectionMode !== "none" ? (
                    <td
                      className="ui-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0 }}
                    />
                  ) : null}
                  {visibleColumns.map((col) => {
                    const pinned = getPinnedCellProps(col);
                    return (
                      <td
                        key={`footer-${col.key}`}
                        className={`${col.className ?? ""} ${pinned.className}`.trim() || undefined}
                        style={{ textAlign: col.align, ...pinned.style }}
                      >
                        {col.footer ?? null}
                      </td>
                    );
                  })}
                  {editable ? (
                    <td className="ui-datagrid__cell--pinned-right" style={{ insetInlineEnd: 0 }} />
                  ) : null}
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      )}

      {effectivePaginated && sortedRows.length > 0 ? (
        <Pager
          total={sortedRows.length}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          pageSizeOptions={pageSizeOptions}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      ) : null}

      {loading ? (
        <div className="ui-datagrid__loading" role="status" aria-label="Loading">
          <ProgressBarCircular indeterminate size={28} strokeWidth={3} showValue={false} />
        </div>
      ) : null}
    </div>
  );
}
