import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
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

export type DataGridFilterMode = "simple" | "checkboxList";
export type DataGridEditMode = "row" | "cell";

export interface DataGridSettings {
  sorts?: DataGridSortDescriptor[];
  colFilters?: Record<string, string>;
  checkboxFilters?: Record<string, string[]>;
  query?: string;
  page?: number;
  pageSize?: number;
  columnOrder?: string[];
  hiddenColumns?: string[];
  colWidths?: Record<string, number>;
}

export interface DataGridColumn<T> {
  key: string;
  header: ReactNode;
  headerTooltip?: string;
  sortable?: boolean;
  filterable?: boolean;
  filterMode?: DataGridFilterMode;
  filterLabel?: string;
  filterValue?: (row: T) => string;
  filterRender?: (value: string, onChange: (value: string) => void) => ReactNode;
  visible?: boolean;
  resizable?: boolean;
  pinned?: "left" | "right";
  /** Alias for `pinned` ("left" | "right"). */
  frozen?: "left" | "right";
  /** Nested child columns for composite/banded headers. */
  children?: DataGridColumn<T>[];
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
  render?: (row: T) => ReactNode;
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
  onRowDoubleClick?: (row: T) => void;
  onCellClick?: (row: T, column: DataGridColumn<T>, rowIndex: number, colIndex: number) => void;
  onCellContextMenu?: (
    row: T,
    column: DataGridColumn<T>,
    event: MouseEvent<HTMLTableCellElement>,
  ) => void;
  allowColumnResize?: boolean;
  allowColumnReorder?: boolean;
  onColumnOrderChange?: (columnKeys: string[]) => void;
  allowColumnPicking?: boolean;
  allowMultiColumnSorting?: boolean;
  showMultiColumnSortingIndex?: boolean;
  filterMode?: DataGridFilterMode;
  allowRowReorder?: boolean;
  onRowReorder?: (fromIndex: number, toIndex: number, reorderedRows: T[]) => void;
  expandable?: boolean;
  renderExpandedRow?: (row: T) => ReactNode;
  expandedKeys?: string[];
  onExpandedKeysChange?: (keys: string[]) => void;
  expandAllRows?: boolean;
  groupBy?: string;
  renderGroupHeader?: (groupKey: string, groupRows: T[]) => ReactNode;
  expandAllGroups?: boolean;
  editable?: boolean;
  editMode?: DataGridEditMode;
  onRowSave?: (row: T, updatedValues: Record<string, unknown>) => void;
  onRowCancel?: (row: T) => void;
  settings?: DataGridSettings;
  onSettingsChange?: (settings: DataGridSettings) => void;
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

function flattenLeafColumns<T>(cols: DataGridColumn<T>[]): DataGridColumn<T>[] {
  const result: DataGridColumn<T>[] = [];
  for (const col of cols) {
    if (col.children && col.children.length > 0) {
      result.push(...flattenLeafColumns(col.children));
    } else {
      result.push(col);
    }
  }
  return result;
}

function getMaxColumnDepth<T>(cols: DataGridColumn<T>[]): number {
  let max = 1;
  for (const col of cols) {
    if (col.children && col.children.length > 0) {
      max = Math.max(max, 1 + getMaxColumnDepth(col.children));
    }
  }
  return max;
}

interface HeaderCellNode<T> {
  col: DataGridColumn<T>;
  colSpan: number;
  rowSpan: number;
  isLeaf: boolean;
}

function buildHeaderMatrix<T>(
  cols: DataGridColumn<T>[],
  hiddenCols: Set<string>,
): HeaderCellNode<T>[][] {
  const countVisibleLeaves = (c: DataGridColumn<T>): number => {
    if (c.children && c.children.length > 0) {
      return c.children.reduce((acc, child) => acc + countVisibleLeaves(child), 0);
    }
    return hiddenCols.has(c.key) ? 0 : 1;
  };

  const depth = getMaxColumnDepth(cols);
  const rows: HeaderCellNode<T>[][] = Array.from({ length: depth }, () => []);

  const walk = (list: DataGridColumn<T>[], level: number) => {
    for (const col of list) {
      const leafCount = countVisibleLeaves(col);
      if (leafCount === 0) continue;
      if (col.children && col.children.length > 0) {
        rows[level].push({ col, colSpan: leafCount, rowSpan: 1, isLeaf: false });
        walk(col.children, level + 1);
      } else {
        rows[level].push({ col, colSpan: 1, rowSpan: depth - level, isLeaf: true });
      }
    }
  };

  walk(cols, 0);
  return rows;
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let raw = value instanceof Date ? value.toISOString() : String(value);
  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const rest = raw.slice(leading.length);
  const firstSignificant = rest.charAt(0);
  let dangerous = raw.startsWith("\t") || raw.startsWith("\r");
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
  const leafCols = flattenLeafColumns(columns);
  const exportCols = leafCols.filter((col) => col.exportable !== false);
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

function isEditingInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, select, textarea, [contenteditable='true']"));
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

const DATA_GRID_DRAG_COL_WIDTH = 32;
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

function getColumnPinSide<T>(col: DataGridColumn<T>): "left" | "right" | undefined {
  return col.frozen ?? col.pinned;
}

function areStringArraysEqual(a?: string[], b?: string[]): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

function areStringRecordsEqual(a?: Record<string, string>, b?: Record<string, string>): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => a[k] === b[k]);
}

function areNumberRecordsEqual(a?: Record<string, number>, b?: Record<string, number>): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => a[k] === b[k]);
}

function areStringArrayRecordsEqual(
  a?: Record<string, string[]>,
  b?: Record<string, string[]>,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => areStringArraysEqual(a[k], b[k]));
}

function areSortsEqual(a?: DataGridSortDescriptor[], b?: DataGridSortDescriptor[]): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((s, i) => s.key === b[i].key && s.dir === b[i].dir);
}

function areSettingsEqual(a?: DataGridSettings | null, b?: DataGridSettings | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.query === b.query &&
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    areSortsEqual(a.sorts, b.sorts) &&
    areStringRecordsEqual(a.colFilters, b.colFilters) &&
    areStringArrayRecordsEqual(a.checkboxFilters, b.checkboxFilters) &&
    areStringArraysEqual(a.columnOrder, b.columnOrder) &&
    areStringArraysEqual(a.hiddenColumns, b.hiddenColumns) &&
    areNumberRecordsEqual(a.colWidths, b.colWidths)
  );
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
  onRowDoubleClick,
  onCellClick,
  onCellContextMenu,
  allowColumnResize = false,
  allowColumnReorder = false,
  onColumnOrderChange,
  allowColumnPicking = false,
  allowMultiColumnSorting = false,
  showMultiColumnSortingIndex = true,
  filterMode = "simple",
  allowRowReorder = false,
  onRowReorder,
  expandable = false,
  renderExpandedRow,
  expandedKeys: controlledExpandedKeys,
  onExpandedKeysChange,
  expandAllRows,
  groupBy,
  renderGroupHeader,
  expandAllGroups,
  editable = false,
  editMode = "row",
  onRowSave,
  onRowCancel,
  settings,
  onSettingsChange,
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
  const leafColumns = useMemo(() => flattenLeafColumns(columns), [columns]);
  const hasBandedHeaders = useMemo(
    () => columns.some((c) => c.children && c.children.length > 0),
    [columns],
  );

  const [query, setQuery] = useState(settings?.query ?? "");
  const [colFilters, setColFilters] = useState<Record<string, string>>(settings?.colFilters ?? {});
  const [checkboxFilters, setCheckboxFilters] = useState<Record<string, string[]>>(
    settings?.checkboxFilters ?? {},
  );
  const gridId = useId();
  const [openCheckboxFilterKey, setOpenCheckboxFilterKey] = useState<string | null>(null);
  const cbFilterTriggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const cbFilterMenuRef = useRef<HTMLDivElement | null>(null);
  const [sorts, setSorts] = useState<DataGridSortDescriptor[]>(settings?.sorts ?? []);
  const [page, setPage] = useState(settings?.page ?? 1);
  const [pageSize, setPageSize] = useState(settings?.pageSize ?? initialPageSize);
  const [internalSelected, setInternalSelected] = useState<string[]>([]);
  const [internalExpanded, setInternalExpanded] = useState<string[]>(() =>
    expandAllRows ? rows.map((r, i) => getRowKey(r, i)) : [],
  );
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
  const [columnOrder, setColumnOrder] = useState<string[]>(
    () => settings?.columnOrder ?? leafColumns.map((c) => c.key),
  );
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(
    () =>
      new Set(
        settings?.hiddenColumns ??
          leafColumns.filter((c) => c.visible === false).map((c) => c.key),
      ),
  );
  const [colWidths, setColWidths] = useState<Record<string, number>>(settings?.colWidths ?? {});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragColKey, setDragColKey] = useState<string | null>(null);
  const [dragRowKey, setDragRowKey] = useState<string | null>(null);
  const [dragOverRowKey, setDragOverRowKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, unknown>>({});
  const [editingCell, setEditingCell] = useState<{ rowKey: string; colKey: string } | null>(null);
  const [cellDraft, setCellDraft] = useState<unknown>(undefined);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(400);

  const selectAllRef = useRef<HTMLInputElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  const rowReorderCleanupRef = useRef<(() => void) | null>(null);
  const prevColVisibleRef = useRef<Map<string, boolean | undefined>>(
    new Map(leafColumns.map((c) => [c.key, c.visible])),
  );
  const lastAppliedSettingsRef = useRef<DataGridSettings | undefined>(settings);
  const lastEmittedSettingsRef = useRef<DataGridSettings | null>(null);
  const prevExpandAllRowsRef = useRef<boolean | undefined>(expandAllRows);
  const prevExpandAllGroupsRef = useRef<boolean | undefined>(expandAllGroups);
  const prevGroupKeysSigRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      resizeCleanupRef.current?.();
      rowReorderCleanupRef.current?.();
    },
    [],
  );

  useEffect(() => {
    if (!openCheckboxFilterKey) return;
    const activeKey = openCheckboxFilterKey;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenCheckboxFilterKey(null);
        cbFilterTriggerRefs.current.get(activeKey)?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !cbFilterMenuRef.current?.contains(target) &&
        !cbFilterTriggerRefs.current.get(activeKey)?.contains(target)
      ) {
        setOpenCheckboxFilterKey(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openCheckboxFilterKey]);

  useEffect(() => {
    setPageSize(initialPageSize);
  }, [initialPageSize]);

  // Sync external settings when provided as a new object with changed values
  useEffect(() => {
    if (!settings || settings === lastAppliedSettingsRef.current) return;
    lastAppliedSettingsRef.current = settings;
    if (areSettingsEqual(settings, lastEmittedSettingsRef.current)) return;
    if (settings.query !== undefined) {
      setQuery((prev) => (prev === settings.query ? prev : settings.query!));
    }
    if (settings.colFilters !== undefined) {
      setColFilters((prev) =>
        areStringRecordsEqual(prev, settings.colFilters) ? prev : settings.colFilters!,
      );
    }
    if (settings.checkboxFilters !== undefined) {
      setCheckboxFilters((prev) =>
        areStringArrayRecordsEqual(prev, settings.checkboxFilters)
          ? prev
          : settings.checkboxFilters!,
      );
    }
    if (settings.sorts !== undefined) {
      setSorts((prev) => (areSortsEqual(prev, settings.sorts) ? prev : settings.sorts!));
    }
    if (settings.page !== undefined) {
      setPage((prev) => (prev === settings.page ? prev : settings.page!));
    }
    if (settings.pageSize !== undefined) {
      setPageSize((prev) => (prev === settings.pageSize ? prev : settings.pageSize!));
    }
    if (settings.columnOrder !== undefined) {
      setColumnOrder((prev) =>
        areStringArraysEqual(prev, settings.columnOrder) ? prev : settings.columnOrder!,
      );
    }
    if (settings.hiddenColumns !== undefined) {
      setHiddenCols((prev) => {
        const incoming = settings.hiddenColumns!;
        if (prev.size === incoming.length && incoming.every((k) => prev.has(k))) return prev;
        return new Set(incoming);
      });
    }
    if (settings.colWidths !== undefined) {
      setColWidths((prev) =>
        areNumberRecordsEqual(prev, settings.colWidths) ? prev : settings.colWidths!,
      );
    }
  }, [settings]);

  // Notify settings changes
  const isFirstRenderRef = useRef(true);
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (!onSettingsChange) return;
    const nextSettings: DataGridSettings = {
      sorts,
      colFilters,
      checkboxFilters,
      query,
      page,
      pageSize,
      columnOrder,
      hiddenColumns: Array.from(hiddenCols),
      colWidths,
    };
    if (areSettingsEqual(nextSettings, lastEmittedSettingsRef.current)) return;
    lastEmittedSettingsRef.current = nextSettings;
    onSettingsChange(nextSettings);
  }, [
    sorts,
    colFilters,
    checkboxFilters,
    query,
    page,
    pageSize,
    columnOrder,
    hiddenCols,
    colWidths,
    onSettingsChange,
  ]);

  useEffect(() => {
    if (expandAllRows === undefined) return;
    if (prevExpandAllRowsRef.current === expandAllRows) return;
    prevExpandAllRowsRef.current = expandAllRows;
    const next = expandAllRows ? rows.map((r, i) => getRowKey(r, i)) : [];
    if (controlledExpandedKeys === undefined) setInternalExpanded(next);
    onExpandedKeysChange?.(next);
  }, [expandAllRows, rows, getRowKey, controlledExpandedKeys, onExpandedKeysChange]);

  useEffect(() => {
    setColumnOrder((prev) => {
      const incoming = leafColumns.map((c) => c.key);
      const kept = prev.filter((k) => incoming.includes(k));
      const added = incoming.filter((k) => !kept.includes(k));
      return [...kept, ...added];
    });
    setHiddenCols((prev) => {
      const prevVisible = prevColVisibleRef.current;
      const nextVisible = new Map<string, boolean | undefined>();
      const next = new Set<string>();
      for (const col of leafColumns) {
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
  }, [leafColumns]);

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
    if (hasBandedHeaders) return leafColumns;
    const colMap = new Map(leafColumns.map((c) => [c.key, c]));
    return columnOrder
      .map((k) => colMap.get(k))
      .filter((c): c is DataGridColumn<T> => Boolean(c));
  }, [leafColumns, columnOrder, hasBandedHeaders]);

  const visibleColumns = useMemo(
    () => orderedColumns.filter((c) => !hiddenCols.has(c.key)),
    [orderedColumns, hiddenCols],
  );

  const headerMatrix = useMemo(() => {
    if (!hasBandedHeaders) return null;
    return buildHeaderMatrix(columns, hiddenCols);
  }, [hasBandedHeaders, columns, hiddenCols]);

  const selected = selectedKeys ?? internalSelected;
  const expanded = controlledExpandedKeys ?? internalExpanded;
  const hasColumnFilters = visibleColumns.some((c) => c.filterable);
  const hasFooter = visibleColumns.some((c) => c.footer !== undefined);
  const showExpandCol = expandable && Boolean(renderExpandedRow);
  const showRowActionsCol = editable && editMode === "row";

  // Distinct values per column for checkboxList filter mode
  const distinctColumnValues = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const col of visibleColumns) {
      if (!col.filterable) continue;
      const mode = col.filterMode ?? filterMode;
      if (mode !== "checkboxList") continue;
      const set = new Set<string>();
      for (const row of rows) {
        const val = col.filterValue
          ? col.filterValue(row)
          : String((row as Record<string, unknown>)[col.key] ?? "");
        set.add(val);
      }
      map.set(col.key, Array.from(set).sort((a, b) => a.localeCompare(b)));
    }
    return map;
  }, [rows, visibleColumns, filterMode]);

  const pinMeta = useMemo(() => {
    const widths = new Map<string, number>();
    for (const col of visibleColumns) {
      const widthPx = parseDataGridPx(col.width);
      const minPx = parseDataGridPx(col.minWidth);
      const resolved = colWidths[col.key] ?? Math.max(widthPx ?? 140, minPx ?? 0);
      widths.set(col.key, resolved > 0 ? resolved : 140);
    }

    const leftOffsets = new Map<string, number>();
    let leftCursor =
      (allowRowReorder ? DATA_GRID_DRAG_COL_WIDTH : 0) +
      (showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0) +
      (selectionMode !== "none" ? DATA_GRID_SELECT_COL_WIDTH : 0);
    let lastLeftKey: string | null = null;
    for (const col of visibleColumns) {
      if (getColumnPinSide(col) === "left") {
        leftOffsets.set(col.key, leftCursor);
        leftCursor += widths.get(col.key) ?? 140;
        lastLeftKey = col.key;
      }
    }

    const rightOffsets = new Map<string, number>();
    let rightCursor = showRowActionsCol ? DATA_GRID_ACTIONS_COL_WIDTH : 0;
    let firstRightKey: string | null = null;
    for (let i = visibleColumns.length - 1; i >= 0; i -= 1) {
      const col = visibleColumns[i];
      if (getColumnPinSide(col) === "right") {
        rightOffsets.set(col.key, rightCursor);
        rightCursor += widths.get(col.key) ?? 140;
        firstRightKey = col.key;
      }
    }

    return { leftOffsets, rightOffsets, lastLeftKey, firstRightKey };
  }, [visibleColumns, colWidths, allowRowReorder, showExpandCol, selectionMode, showRowActionsCol]);

  const getPinnedCellProps = (col: DataGridColumn<T>) => {
    const side = getColumnPinSide(col);
    if (side === "left") {
      const isEdge = pinMeta.lastLeftKey === col.key;
      return {
        className: `dx-datagrid__cell--pinned-left ${isEdge ? "dx-datagrid__cell--pinned-left-edge" : ""}`.trim(),
        style: { insetInlineStart: pinMeta.leftOffsets.get(col.key) ?? 0 },
      };
    }
    if (side === "right") {
      const isEdge = pinMeta.firstRightKey === col.key;
      return {
        className: `dx-datagrid__cell--pinned-right ${isEdge ? "dx-datagrid__cell--pinned-right-edge" : ""}`.trim(),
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
    const fallbackW = Math.max(
      parseDataGridPx(col.width) ?? 140,
      parseDataGridPx(col.minWidth) ?? 0,
    );
    return { minW, maxW, fallbackW };
  };

  const handleResizeStart = (col: DataGridColumn<T>, startX: number, thEl: HTMLElement | null) => {
    resizeCleanupRef.current?.();
    const { minW, maxW, fallbackW } = getColBounds(col);
    const initialWidth = colWidths[col.key] ?? thEl?.getBoundingClientRect().width ?? fallbackW;
    const onMove = (ev: PointerEvent) => {
      const nextWidth = Math.min(
        maxW,
        Math.max(minW, Math.round(initialWidth + (ev.clientX - startX))),
      );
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
    const current = Math.round(
      colWidths[col.key] ?? (measured && measured > 0 ? measured : fallbackW),
    );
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

  const reorderRowByKeys = (sourceKey: string, targetKey: string) => {
    if (!sourceKey || sourceKey === targetKey) return;
    const allKeys = rows.map((r, i) => getRowKey(r, i));
    const fromIdx = allKeys.indexOf(sourceKey);
    const toIdx = allKeys.indexOf(targetKey);
    if (fromIdx >= 0 && toIdx >= 0) {
      const nextRows = [...rows];
      const [moved] = nextRows.splice(fromIdx, 1);
      nextRows.splice(toIdx, 0, moved);
      onRowReorder?.(fromIdx, toIdx, nextRows);
    }
  };

  const handleRowDrop = (targetKey: string) => {
    if (dragRowKey) reorderRowByKeys(dragRowKey, targetKey);
    setDragRowKey(null);
    setDragOverRowKey(null);
  };

  const startRowPointerDrag = (e: ReactPointerEvent<HTMLButtonElement>, sourceKey: string) => {
    if (!allowRowReorder || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    rowReorderCleanupRef.current?.();
    setDragRowKey(sourceKey);
    let lastTargetKey: string | null = null;
    const onMove = (ev: PointerEvent) => {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const rowEl = el?.closest("tr[data-row-key]");
      const targetKey = rowEl?.getAttribute("data-row-key") ?? null;
      lastTargetKey = targetKey;
      setDragOverRowKey(targetKey);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      if (rowReorderCleanupRef.current === cleanup) {
        rowReorderCleanupRef.current = null;
      }
    };
    const onUp = () => {
      cleanup();
      if (lastTargetKey) reorderRowByKeys(sourceKey, lastTargetKey);
      setDragRowKey(null);
      setDragOverRowKey(null);
    };
    const onCancel = () => {
      cleanup();
      setDragRowKey(null);
      setDragOverRowKey(null);
    };
    rowReorderCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const activeColFilters = Object.entries(colFilters).filter(([, v]) => v.trim() !== "");
    const activeCheckboxFilters = Object.entries(checkboxFilters).filter(([, arr]) => arr.length > 0);

    return rows.filter((row) => {
      if (q) {
        const matchesSearch = searchFilter ? searchFilter(row, q) : matchesDefaultSearch(row, q);
        if (!matchesSearch) return false;
      }

      for (const [colKey, filterText] of activeColFilters) {
        const col = leafColumns.find((c) => c.key === colKey);
        const raw = col?.filterValue
          ? col.filterValue(row)
          : String((row as Record<string, unknown>)[colKey] ?? "");
        if (!raw.toLowerCase().includes(filterText.trim().toLowerCase())) {
          return false;
        }
      }

      for (const [colKey, allowedValues] of activeCheckboxFilters) {
        const col = leafColumns.find((c) => c.key === colKey);
        const raw = col?.filterValue
          ? col.filterValue(row)
          : String((row as Record<string, unknown>)[colKey] ?? "");
        if (!allowedValues.includes(raw)) {
          return false;
        }
      }

      return true;
    });
  }, [rows, query, searchFilter, colFilters, checkboxFilters, leafColumns]);

  const sortedRows = useMemo(() => {
    if (sorts.length === 0) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      for (const s of sorts) {
        const col = leafColumns.find((c) => c.key === s.key);
        if (!col) continue;
        const av = col.sortValue ? col.sortValue(a) : (a as Record<string, unknown>)[col.key];
        const bv = col.sortValue ? col.sortValue(b) : (b as Record<string, unknown>)[col.key];
        const cmp = compareSortValues(av, bv);
        if (cmp !== 0) return s.dir === "asc" ? cmp : -cmp;
      }
      return 0;
    });
    return copy;
  }, [filteredRows, sorts, leafColumns]);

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
      selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key],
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

  const startCellEdit = (row: T, rowKey: string, col: DataGridColumn<T>) => {
    if (!editable || editMode !== "cell" || col.editable === false) return;
    setEditingCell({ rowKey, colKey: col.key });
    setCellDraft((row as Record<string, unknown>)[col.key]);
  };

  const saveCellEdit = (row: T, colKey: string) => {
    onRowSave?.(row, { [colKey]: cellDraft });
    setEditingCell(null);
    setCellDraft(undefined);
  };

  const cancelCellEdit = (row: T) => {
    onRowCancel?.(row);
    setEditingCell(null);
    setCellDraft(undefined);
  };

  const groupedEntries = useMemo(() => {
    if (!groupBy) return null;
    const col = leafColumns.find((c) => c.key === groupBy);
    const map = new Map<string, Array<{ row: T; key: string }>>();
    pagedRows.forEach((row, idx) => {
      const raw = col?.sortValue ? col.sortValue(row) : (row as Record<string, unknown>)[groupBy];
      const gKey = raw === null || raw === undefined || raw === "" ? "(Empty)" : String(raw);
      const list = map.get(gKey);
      const entry = { row, key: visibleKeys[idx] };
      if (list) list.push(entry);
      else map.set(gKey, [entry]);
    });
    return Array.from(map.entries());
  }, [groupBy, leafColumns, pagedRows, visibleKeys]);

  const groupKeysSig = groupedEntries ? groupedEntries.map(([gKey]) => gKey).join("\0") : null;
  useEffect(() => {
    if (expandAllGroups === undefined || groupKeysSig === null) return;
    if (
      prevExpandAllGroupsRef.current === expandAllGroups &&
      prevGroupKeysSigRef.current === groupKeysSig
    ) {
      return;
    }
    prevExpandAllGroupsRef.current = expandAllGroups;
    prevGroupKeysSigRef.current = groupKeysSig;
    if (expandAllGroups) {
      setCollapsedGroups((prev) => (prev.size === 0 ? prev : new Set()));
    } else {
      const keys = groupKeysSig ? groupKeysSig.split("\0") : [];
      setCollapsedGroups(new Set(keys));
    }
  }, [expandAllGroups, groupKeysSig]);

  const totalColSpan =
    visibleColumns.length +
    (allowRowReorder ? 1 : 0) +
    (selectionMode !== "none" ? 1 : 0) +
    (showExpandCol ? 1 : 0) +
    (showRowActionsCol ? 1 : 0);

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
    "dx-datagrid",
    density === "compact" ? "dx-datagrid--compact" : "",
    gridLines === "both" ? "dx-datagrid--lines-both" : "",
    gridLines === "vertical" ? "dx-datagrid--lines-vertical" : "",
    gridLines === "none" ? "dx-datagrid--lines-none" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const tableClasses = ["dx-table", striped ? "dx-table--striped" : ""].filter(Boolean).join(" ");
  const scrollClasses = [
    "dx-table-wrap",
    effectiveMaxHeight !== undefined ? "dx-datagrid__scroll--sticky" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedEmpty = emptyContent ?? <EmptyState title={emptyLabel} />;
  const rowClickable = Boolean(onRowClick) || (allowRowSelectOnClick && selectionMode !== "none");

  const focusCellAt = (rowIdx: number, colIdx: number) => {
    const el = tableRef.current?.querySelector<HTMLElement>(
      `[data-grid-row="${rowIdx}"][data-grid-col="${colIdx}"]`,
    );
    el?.focus();
  };

  const handleCellKeyDown = (
    e: KeyboardEvent<HTMLTableCellElement>,
    row: T,
    rowKey: string,
    col: DataGridColumn<T>,
    rowIndex: number,
    colIndex: number,
  ) => {
    if (isEditingInputTarget(e.target)) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusCellAt(rowIndex, Math.min(visibleColumns.length - 1, colIndex + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusCellAt(rowIndex, Math.max(0, colIndex - 1));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      focusCellAt(Math.min(pagedRows.length - 1, rowIndex + 1), colIndex);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusCellAt(Math.max(0, rowIndex - 1), colIndex);
    } else if (e.key === "Enter") {
      if (editable && editMode === "cell" && col.editable !== false) {
        e.preventDefault();
        startCellEdit(row, rowKey, col);
      } else if (onCellClick) {
        e.preventDefault();
        onCellClick(row, col, rowIndex, colIndex);
      }
    }
  };

  const dragColOffset = 0;
  const expandColOffset = allowRowReorder ? DATA_GRID_DRAG_COL_WIDTH : 0;
  const selectColOffset = expandColOffset + (showExpandCol ? DATA_GRID_EXPAND_COL_WIDTH : 0);

  const renderLeafHeaderCell = (col: DataGridColumn<T>, rowSpan = 1) => {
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
        rowSpan={rowSpan > 1 ? rowSpan : undefined}
        aria-sort={ariaSort}
        title={col.headerTooltip}
        draggable={allowColumnReorder && !hasBandedHeaders}
        onDragStart={
          allowColumnReorder && !hasBandedHeaders ? () => setDragColKey(col.key) : undefined
        }
        onDragOver={allowColumnReorder && !hasBandedHeaders ? (e) => e.preventDefault() : undefined}
        onDrop={allowColumnReorder && !hasBandedHeaders ? () => handleColumnDrop(col.key) : undefined}
        className={`${col.headerClassName ?? ""} ${
          allowColumnReorder && !hasBandedHeaders ? "dx-datagrid__th--reorderable" : ""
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
              className="dx-datagrid__sort-btn"
            >
              <span>{col.header}</span>
              <span
                className={`dx-datagrid__sort-icon ${isSorted ? "dx-datagrid__sort-icon--active" : ""}`.trim()}
              >
                <Icon name={sortIconName} size={14} />
                {showMultiColumnSortingIndex && sorts.length > 1 && isSorted ? (
                  <span className="dx-datagrid__sort-badge">{sortIndex + 1}</span>
                ) : null}
              </span>
            </button>
          ) : (
            <span className="dx-datagrid__sort-btn">
              <span>{col.header}</span>
              <button
                type="button"
                aria-label={`Sort by ${col.filterLabel ?? col.key}`}
                onClick={(e) => toggleSort(col.key, e.shiftKey)}
                className={`dx-datagrid__sort-icon ${isSorted ? "dx-datagrid__sort-icon--active" : ""}`.trim()}
              >
                <Icon name={sortIconName} size={14} />
                {showMultiColumnSortingIndex && sorts.length > 1 && isSorted ? (
                  <span className="dx-datagrid__sort-badge">{sortIndex + 1}</span>
                ) : null}
              </button>
            </span>
          )
        ) : (
          col.header
        )}
        {canResize
          ? (() => {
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
                  className="dx-datagrid__resizer"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleResizeStart(col, e.clientX, e.currentTarget.parentElement);
                  }}
                  onKeyDown={(e) => handleResizeKeyDown(col, e, e.currentTarget.parentElement)}
                />
              );
            })()
          : null}
      </th>
    );
  };

  const renderDataRow = (row: T, key: string, rowIndex: number) => {
    const isSelected = selected.includes(key);
    const isExpanded = showExpandCol && expanded.includes(key);
    const isEditingRow = showRowActionsCol && editingKey === key;
    const isDragOver = allowRowReorder && dragOverRowKey === key;
    const rowClasses = [
      isSelected ? "dx-datagrid__row--selected" : "",
      rowClickable ? "dx-datagrid__row--clickable" : "",
      isDragOver ? "dx-datagrid__row--drag-over" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <Fragment key={key}>
        <tr
          data-row-key={allowRowReorder ? key : undefined}
          className={rowClasses || undefined}
          style={useVirtualWindow ? { height: rowHeight } : undefined}
          aria-selected={selectionMode !== "none" ? isSelected : undefined}
          draggable={allowRowReorder || undefined}
          onDragStart={allowRowReorder ? () => setDragRowKey(key) : undefined}
          onDragOver={
            allowRowReorder
              ? (e) => {
                  e.preventDefault();
                  setDragOverRowKey(key);
                }
              : undefined
          }
          onDragLeave={
            allowRowReorder
              ? () => setDragOverRowKey((prev) => (prev === key ? null : prev))
              : undefined
          }
          onDrop={allowRowReorder ? () => handleRowDrop(key) : undefined}
          onDragEnd={
            allowRowReorder
              ? () => {
                  setDragRowKey(null);
                  setDragOverRowKey(null);
                }
              : undefined
          }
          tabIndex={onRowClick || allowRowSelectOnClick ? 0 : undefined}
          onKeyDown={(e) => {
            if (isEditingInputTarget(e.target)) return;
            if (e.key === "Enter" || e.key === " ") {
              if (e.target === e.currentTarget) {
                e.preventDefault();
                if (allowRowSelectOnClick && selectionMode !== "none") {
                  toggleRow(key);
                }
                onRowClick?.(row);
              }
            }
          }}
          onClick={(e) => {
            if (isInteractiveTarget(e.target)) return;
            if (allowRowSelectOnClick && selectionMode !== "none") {
              toggleRow(key);
            }
            onRowClick?.(row);
          }}
          onDoubleClick={(e) => {
            if (isInteractiveTarget(e.target)) return;
            onRowDoubleClick?.(row);
          }}
        >
          {allowRowReorder ? (
            <td
              className="dx-datagrid__drag-col dx-datagrid__cell--pinned-left"
              style={{ insetInlineStart: dragColOffset }}
              onClick={(e) => e.stopPropagation()}
              title="Drag or use arrow keys to reorder row"
            >
              <button
                type="button"
                className="dx-datagrid__drag-handle"
                aria-label="Reorder row. Press ArrowUp or ArrowDown to move."
                onPointerDown={(e) => startRowPointerDrag(e, key)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                  e.preventDefault();
                  e.stopPropagation();
                  const allKeys = rows.map((r, i) => getRowKey(r, i));
                  const fromIdx = allKeys.indexOf(key);
                  const toIdx = fromIdx + (e.key === "ArrowUp" ? -1 : 1);
                  if (fromIdx < 0 || toIdx < 0 || toIdx >= rows.length) return;
                  const nextRows = [...rows];
                  const [moved] = nextRows.splice(fromIdx, 1);
                  nextRows.splice(toIdx, 0, moved);
                  onRowReorder?.(fromIdx, toIdx, nextRows);
                }}
              >
                <Icon name="drag_indicator" size={14} />
              </button>
            </td>
          ) : null}
          {showExpandCol ? (
            <td
              className="dx-datagrid__expand-col dx-datagrid__cell--pinned-left"
              style={{ insetInlineStart: expandColOffset }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="dx-datagrid__expand-btn"
                aria-expanded={isExpanded}
                aria-label={isExpanded ? "Collapse row" : "Expand row"}
                onClick={() => toggleExpand(key)}
              >
                {isExpanded ? (
                  <Icon name="keyboard_arrow_down" size={14} />
                ) : (
                  <Icon name="chevron_right" size={14} />
                )}
              </button>
            </td>
          ) : null}
          {selectionMode !== "none" ? (
            <td
              className="dx-datagrid__cell--pinned-left"
              style={{ insetInlineStart: selectColOffset }}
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
          {visibleColumns.map((col, colIndex) => {
            const isCellEditing =
              editable &&
              editMode === "cell" &&
              editingCell?.rowKey === key &&
              editingCell?.colKey === col.key;
            const canEditCell = (isEditingRow || isCellEditing) && col.editable !== false;
            const cellVal = isCellEditing ? cellDraft : editDraft[col.key];
            const pinned = getPinnedCellProps(col);
            const isCellEditableTarget = editable && editMode === "cell" && col.editable !== false;

            return (
              <td
                key={col.key}
                data-grid-row={rowIndex}
                data-grid-col={colIndex}
                tabIndex={onCellClick || isCellEditableTarget ? 0 : undefined}
                onKeyDown={(e) => handleCellKeyDown(e, row, key, col, rowIndex, colIndex)}
                onClick={(e) => {
                  if (isCellEditableTarget && !isCellEditing) {
                    e.stopPropagation();
                    startCellEdit(row, key, col);
                  }
                  onCellClick?.(row, col, rowIndex, colIndex);
                }}
                onContextMenu={
                  onCellContextMenu ? (e) => onCellContextMenu(row, col, e) : undefined
                }
                className={`${col.className ?? ""} ${pinned.className} ${
                  isCellEditableTarget ? "dx-datagrid__cell--editable" : ""
                }`.trim() || undefined}
                style={{
                  minWidth: col.minWidth,
                  maxWidth: col.maxWidth,
                  textAlign: col.align,
                  ...pinned.style,
                }}
              >
                {canEditCell ? (
                  col.renderEdit ? (
                    col.renderEdit(row, cellVal, (v) => {
                      if (isCellEditing) setCellDraft(v);
                      else setEditDraft((prev) => ({ ...prev, [col.key]: v }));
                    })
                  ) : (
                    <input
                      type="text"
                      autoFocus={isCellEditing}
                      value={String(cellVal ?? "")}
                      onChange={(e) => {
                        if (isCellEditing) setCellDraft(e.target.value);
                        else setEditDraft((prev) => ({ ...prev, [col.key]: e.target.value }));
                      }}
                      onBlur={isCellEditing ? () => saveCellEdit(row, col.key) : undefined}
                      onKeyDown={
                        isCellEditing
                          ? (e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                saveCellEdit(row, col.key);
                              } else if (e.key === "Escape") {
                                e.preventDefault();
                                cancelCellEdit(row);
                              }
                            }
                          : undefined
                      }
                      aria-label={`Edit ${typeof col.header === "string" ? col.header : col.key}`}
                      className="dx-input dx-datagrid__edit-input"
                    />
                  )
                ) : col.render ? (
                  col.render(row)
                ) : (
                  String((row as Record<string, unknown>)[col.key] ?? "")
                )}
              </td>
            );
          })}
          {showRowActionsCol ? (
            <td
              className="dx-datagrid__actions-col dx-datagrid__cell--pinned-right"
              style={{ insetInlineEnd: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {isEditingRow ? (
                <div className="dx-datagrid__edit-actions">
                  <Button
                    size="sm"
                    variant="filled"
                    severity="primary"
                    onClick={() => saveEdit(row)}
                  >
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
          <tr className="dx-datagrid__expanded-row">
            <td colSpan={totalColSpan}>{renderExpandedRow(row)}</td>
          </tr>
        ) : null}
      </Fragment>
    );
  };

  const headerRowCount = headerMatrix ? headerMatrix.length : 1;

  return (
    <div className={gridClasses} style={style} aria-busy={loading || undefined} {...rest}>
      {header ? <div className="dx-datagrid__header">{header}</div> : null}

      {searchable || allowColumnPicking || exportable ? (
        <div className="dx-filter-bar dx-datagrid__toolbar">
          {searchable ? (
            <div className="dx-search-field">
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
                className="dx-search-field__input"
              />
            </div>
          ) : (
            <span />
          )}
          <div className="dx-datagrid__toolbar-actions">
            {exportable ? (
              <Button
                size="sm"
                onClick={() => {
                  const csv = formatDataGridCsv(sortedRows, visibleColumns);
                  if (onExportCsv) {
                    onExportCsv(csv, sortedRows);
                    return;
                  }
                  if (
                    typeof document !== "undefined" &&
                    typeof URL !== "undefined" &&
                    typeof URL.createObjectURL === "function"
                  ) {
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
              <div className="dx-datagrid__picker">
                <Button
                  size="sm"
                  aria-expanded={pickerOpen}
                  onClick={() => setPickerOpen((v) => !v)}
                >
                  <Icon name="view_column" size={14} />
                  Columns
                </Button>
                {pickerOpen ? (
                  <div className="dx-datagrid__picker-menu" role="group" aria-label="Columns">
                    {orderedColumns.map((col) => {
                      const checked = !hiddenCols.has(col.key);
                      const label = typeof col.header === "string" ? col.header : col.key;
                      return (
                        <label key={col.key} className="dx-datagrid__picker-item">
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
            ref={tableRef}
            className={tableClasses}
            role={selectionMode !== "none" ? "grid" : undefined}
            aria-label={ariaLabel}
          >
            <thead>
              {headerMatrix ? (
                headerMatrix.map((rowCells, levelIdx) => (
                  <tr key={`hdr-lvl-${levelIdx}`}>
                    {levelIdx === 0 && allowRowReorder ? (
                      <th
                        rowSpan={headerRowCount}
                        className="dx-datagrid__drag-col dx-datagrid__cell--pinned-left"
                        style={{ insetInlineStart: dragColOffset }}
                      />
                    ) : null}
                    {levelIdx === 0 && showExpandCol ? (
                      <th
                        rowSpan={headerRowCount}
                        className="dx-datagrid__expand-col dx-datagrid__cell--pinned-left"
                        style={{ insetInlineStart: expandColOffset }}
                      />
                    ) : null}
                    {levelIdx === 0 && selectionMode !== "none" ? (
                      <th
                        rowSpan={headerRowCount}
                        className="dx-datagrid__select-col dx-datagrid__cell--pinned-left"
                        style={{ insetInlineStart: selectColOffset }}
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
                    {rowCells.map((cell) =>
                      cell.isLeaf ? (
                        renderLeafHeaderCell(cell.col, cell.rowSpan)
                      ) : (
                        <th
                          key={`band-${cell.col.key}`}
                          colSpan={cell.colSpan}
                          className={`dx-datagrid__band-header ${cell.col.headerClassName ?? ""}`.trim()}
                          style={{ textAlign: cell.col.align ?? "center" }}
                        >
                          {cell.col.header}
                        </th>
                      ),
                    )}
                    {levelIdx === 0 && showRowActionsCol ? (
                      <th
                        rowSpan={headerRowCount}
                        className="dx-datagrid__actions-col dx-datagrid__cell--pinned-right"
                        style={{ insetInlineEnd: 0 }}
                      >
                        Actions
                      </th>
                    ) : null}
                  </tr>
                ))
              ) : (
                <tr>
                  {allowRowReorder ? (
                    <th
                      className="dx-datagrid__drag-col dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: dragColOffset }}
                    />
                  ) : null}
                  {showExpandCol ? (
                    <th
                      className="dx-datagrid__expand-col dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: expandColOffset }}
                    />
                  ) : null}
                  {selectionMode !== "none" ? (
                    <th
                      className="dx-datagrid__select-col dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: selectColOffset }}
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
                  {visibleColumns.map((col) => renderLeafHeaderCell(col))}
                  {showRowActionsCol ? (
                    <th
                      className="dx-datagrid__actions-col dx-datagrid__cell--pinned-right"
                      style={{ insetInlineEnd: 0 }}
                    >
                      Actions
                    </th>
                  ) : null}
                </tr>
              )}
              {hasColumnFilters ? (
                <tr className="dx-datagrid__filter-row">
                  {allowRowReorder ? (
                    <th
                      className="dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: dragColOffset }}
                    />
                  ) : null}
                  {showExpandCol ? (
                    <th
                      className="dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: expandColOffset }}
                    />
                  ) : null}
                  {selectionMode !== "none" ? (
                    <th
                      className="dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: selectColOffset }}
                    />
                  ) : null}
                  {visibleColumns.map((col) => {
                    const label =
                      col.filterLabel ?? (typeof col.header === "string" ? col.header : col.key);
                    const value = colFilters[col.key] ?? "";
                    const effectiveColFilterMode = col.filterMode ?? filterMode;
                    const handleChange = (val: string) => {
                      setColFilters((prev) => ({ ...prev, [col.key]: val }));
                      setPage(1);
                    };

                    const pinned = getPinnedCellProps(col);
                    const distinctVals = distinctColumnValues.get(col.key) ?? [];
                    const selectedVals = checkboxFilters[col.key] ?? [];
                    const isMenuOpen = openCheckboxFilterKey === col.key;
                    const menuId = `${gridId}-cb-filter-${col.key}`;

                    return (
                      <th
                        key={`filter-${col.key}`}
                        className={pinned.className || undefined}
                        style={pinned.style}
                      >
                        {col.filterable ? (
                          col.filterRender ? (
                            col.filterRender(value, handleChange)
                          ) : effectiveColFilterMode === "checkboxList" ? (
                            <div className="dx-datagrid__cb-filter">
                              <button
                                ref={(el) => {
                                  if (el) cbFilterTriggerRefs.current.set(col.key, el);
                                  else cbFilterTriggerRefs.current.delete(col.key);
                                }}
                                type="button"
                                className={`dx-datagrid__cb-filter-trigger ${
                                  selectedVals.length > 0
                                    ? "dx-datagrid__cb-filter-trigger--active"
                                    : ""
                                }`.trim()}
                                aria-expanded={isMenuOpen}
                                aria-haspopup="true"
                                aria-controls={menuId}
                                aria-label={`Filter ${label}`}
                                onClick={() =>
                                  setOpenCheckboxFilterKey((prev) =>
                                    prev === col.key ? null : col.key,
                                  )
                                }
                              >
                                <Icon name="filter_list" size={14} />
                                <span>
                                  {selectedVals.length > 0
                                    ? `${selectedVals.length} selected`
                                    : `Filter ${label}`}
                                </span>
                              </button>
                              {isMenuOpen ? (
                                <div
                                  ref={cbFilterMenuRef}
                                  id={menuId}
                                  className="dx-datagrid__cb-filter-menu"
                                  role="group"
                                  aria-label={`Filter options for ${label}`}
                                >
                                  <div className="dx-datagrid__cb-filter-actions">
                                    <button
                                      type="button"
                                      className="dx-datagrid__cb-filter-link"
                                      onClick={() => {
                                        setCheckboxFilters((prev) => ({
                                          ...prev,
                                          [col.key]: [...distinctVals],
                                        }));
                                        setPage(1);
                                      }}
                                    >
                                      All
                                    </button>
                                    <button
                                      type="button"
                                      className="dx-datagrid__cb-filter-link"
                                      onClick={() => {
                                        setCheckboxFilters((prev) => ({
                                          ...prev,
                                          [col.key]: [],
                                        }));
                                        setPage(1);
                                      }}
                                    >
                                      Clear
                                    </button>
                                  </div>
                                  <div className="dx-datagrid__cb-filter-list">
                                    {distinctVals.map((opt) => {
                                      const checked = selectedVals.includes(opt);
                                      return (
                                        <label key={opt} className="dx-datagrid__picker-item">
                                          <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => {
                                              const next = checked
                                                ? selectedVals.filter((v) => v !== opt)
                                                : [...selectedVals, opt];
                                              setCheckboxFilters((prev) => ({
                                                ...prev,
                                                [col.key]: next,
                                              }));
                                              setPage(1);
                                            }}
                                          />
                                          <span>{opt || "(Empty)"}</span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          ) : (
                            <input
                              type="search"
                              value={value}
                              onChange={(e) => handleChange(e.target.value)}
                              placeholder={`Filter ${label}…`}
                              aria-label={`Filter ${label}`}
                              className="dx-input dx-datagrid__filter-input"
                            />
                          )
                        ) : null}
                      </th>
                    );
                  })}
                  {showRowActionsCol ? (
                    <th className="dx-datagrid__cell--pinned-right" style={{ insetInlineEnd: 0 }} />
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
                (() => {
                  let globalRowIndex = 0;
                  return groupedEntries.map(([gKey, entries]) => {
                    const isCollapsed = collapsedGroups.has(gKey);
                    const groupRows = entries.map((e) => e.row);
                    const groupStartIndex = globalRowIndex;
                    globalRowIndex += entries.length;
                    return (
                      <Fragment key={`group-${gKey}`}>
                        <tr className="dx-datagrid__group-row">
                          <td colSpan={totalColSpan}>
                            <button
                              type="button"
                              className="dx-datagrid__group-toggle"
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
                              {isCollapsed ? (
                                <Icon name="chevron_right" size={14} />
                              ) : (
                                <Icon name="keyboard_arrow_down" size={14} />
                              )}
                              <span>
                                {renderGroupHeader ? renderGroupHeader(gKey, groupRows) : gKey}
                              </span>
                              <span className="dx-datagrid__group-count">{entries.length}</span>
                            </button>
                          </td>
                        </tr>
                        {!isCollapsed
                          ? entries.map((e, eIdx) =>
                              renderDataRow(e.row, e.key, groupStartIndex + eIdx),
                            )
                          : null}
                      </Fragment>
                    );
                  });
                })()
              ) : (
                <>
                  {topSpacerHeight > 0 ? (
                    <tr aria-hidden="true" className="dx-datagrid__spacer-row">
                      <td colSpan={totalColSpan} style={{ height: topSpacerHeight, padding: 0 }} />
                    </tr>
                  ) : null}
                  {pagedRows
                    .slice(startIdx, endIdx)
                    .map((row, sliceIdx) =>
                      renderDataRow(row, visibleKeys[startIdx + sliceIdx], startIdx + sliceIdx),
                    )}
                  {bottomSpacerHeight > 0 ? (
                    <tr aria-hidden="true" className="dx-datagrid__spacer-row">
                      <td colSpan={totalColSpan} style={{ height: bottomSpacerHeight, padding: 0 }} />
                    </tr>
                  ) : null}
                </>
              )}
            </tbody>
            {hasFooter ? (
              <tfoot>
                <tr>
                  {allowRowReorder ? (
                    <td
                      className="dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: dragColOffset }}
                    />
                  ) : null}
                  {showExpandCol ? (
                    <td
                      className="dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: expandColOffset }}
                    />
                  ) : null}
                  {selectionMode !== "none" ? (
                    <td
                      className="dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: selectColOffset }}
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
                  {showRowActionsCol ? (
                    <td className="dx-datagrid__cell--pinned-right" style={{ insetInlineEnd: 0 }} />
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
        <div className="dx-datagrid__loading" role="status" aria-label="Loading">
          <ProgressBarCircular indeterminate size={28} strokeWidth={3} showValue={false} />
        </div>
      ) : null}
    </div>
  );
}
