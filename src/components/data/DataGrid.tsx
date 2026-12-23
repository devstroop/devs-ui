import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { EmptyState } from "../feedback/EmptyState.js";
import { ProgressBarCircular } from "../feedback/ProgressBarCircular.js";
import { Button } from "../forms/Button.js";
import { CheckBox } from "../forms/CheckBox.js";
import { Icon } from "../fundamentals/Icon.js";
import {
  DataGridFilterPopover,
  isAdvancedFilterActive,
  matchesAdvancedFilter,
} from "./DataGridFilterPopover.js";
import type {
  DataGridColumn,
  DataGridColumnFilter,
  DataGridEditMode,
  DataGridFilterCondition,
  DataGridFilterMode,
  DataGridFilterOperator,
  DataGridLoadDataArgs,
  DataGridProps,
  DataGridSettings,
  DataGridSortDescriptor,
  DataGridSortValue,
} from "./DataGridTypes.js";
import { Pager } from "./Pager.js";
import {
  DATA_GRID_ACTIONS_COL_WIDTH,
  DATA_GRID_DRAG_COL_WIDTH,
  DATA_GRID_EXPAND_COL_WIDTH,
  DATA_GRID_SELECT_COL_WIDTH,
  areAdvancedFiltersEqual,
  areNumberRecordsEqual,
  areSettingsEqual,
  areSortsEqual,
  areStringArrayRecordsEqual,
  areStringArraysEqual,
  areStringRecordsEqual,
  buildHeaderMatrix,
  compareSortValues,
  flattenLeafColumns,
  formatDataGridCsv,
  getColumnPinSide,
  isEditingInputTarget,
  isInteractiveTarget,
  parseDataGridPx,
} from "./dataGridUtils.js";

export { formatDataGridCsv };
export type {
  DataGridColumn,
  DataGridColumnFilter,
  DataGridEditMode,
  DataGridFilterCondition,
  DataGridFilterMode,
  DataGridFilterOperator,
  DataGridLoadDataArgs,
  DataGridProps,
  DataGridSettings,
  DataGridSortDescriptor,
  DataGridSortValue,
};

export function DataGrid<T>({
  rows,
  columns,
  getRowKey,
  totalCount,
  onLoadData,
  header,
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
  onColumnResize,
  allowColumnReorder = false,
  onColumnOrderChange,
  allowColumnPicking = false,
  allowMultiColumnSorting = false,
  showMultiColumnSortingIndex = true,
  filterMode = "advanced",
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

  const [colFilters, setColFilters] = useState<Record<string, string>>(settings?.colFilters ?? {});
  const [checkboxFilters, setCheckboxFilters] = useState<Record<string, string[]>>(
    settings?.checkboxFilters ?? {},
  );
  const [advancedFilters, setAdvancedFilters] = useState<Record<string, DataGridColumnFilter>>(
    settings?.advancedFilters ?? {},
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
  const pickerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const pickerMenuRef = useRef<HTMLDivElement | null>(null);
  const [dragColKey, setDragColKey] = useState<string | null>(null);
  const [dragOverColKey, setDragOverColKey] = useState<string | null>(null);
  const [dragRowKey, setDragRowKey] = useState<string | null>(null);
  const [dragOverRowKey, setDragOverRowKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, unknown>>({});
  const [editingCell, setEditingCell] = useState<{ rowKey: string; colKey: string } | null>(null);
  const [cellDraft, setCellDraft] = useState<unknown>(undefined);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(400);

  const [measuredWidths, setMeasuredWidths] = useState<Record<string, number>>({});
  const [scrollEdges, setScrollEdges] = useState({ left: false, right: false });
  const utilityHeaderRefs = useRef<Record<string, HTMLTableCellElement | null>>({});
  const leafHeaderRefs = useRef<Map<string, HTMLTableCellElement>>(new Map());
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
    if (!pickerOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setPickerOpen(false);
        pickerTriggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !pickerMenuRef.current?.contains(target) &&
        !pickerTriggerRef.current?.contains(target)
      ) {
        setPickerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [pickerOpen]);

  useEffect(() => {
    setPageSize(initialPageSize);
  }, [initialPageSize]);

  // Sync external settings when provided as a new object with changed values
  useEffect(() => {
    if (!settings || settings === lastAppliedSettingsRef.current) return;
    lastAppliedSettingsRef.current = settings;
    if (areSettingsEqual(settings, lastEmittedSettingsRef.current)) return;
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
    if (settings.advancedFilters !== undefined) {
      setAdvancedFilters((prev) =>
        areAdvancedFiltersEqual(prev, settings.advancedFilters)
          ? prev
          : settings.advancedFilters!,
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
      advancedFilters,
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
    advancedFilters,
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

    const dragW = allowRowReorder ? (measuredWidths.__drag ?? DATA_GRID_DRAG_COL_WIDTH) : 0;
    const expandW = showExpandCol ? (measuredWidths.__expand ?? DATA_GRID_EXPAND_COL_WIDTH) : 0;
    const selectW =
      selectionMode !== "none" ? (measuredWidths.__select ?? DATA_GRID_SELECT_COL_WIDTH) : 0;
    const actionsW = showRowActionsCol
      ? (measuredWidths.__actions ?? DATA_GRID_ACTIONS_COL_WIDTH)
      : 0;

    const leftOffsets = new Map<string, number>();
    let leftCursor = dragW + expandW + selectW;
    let lastLeftKey: string | null = null;
    for (const col of visibleColumns) {
      if (getColumnPinSide(col) === "left") {
        leftOffsets.set(col.key, leftCursor);
        leftCursor += colWidths[col.key] ?? measuredWidths[col.key] ?? widths.get(col.key) ?? 140;
        lastLeftKey = col.key;
      }
    }

    const rightOffsets = new Map<string, number>();
    let rightCursor = actionsW;
    let firstRightKey: string | null = null;
    for (let i = visibleColumns.length - 1; i >= 0; i -= 1) {
      const col = visibleColumns[i];
      if (getColumnPinSide(col) === "right") {
        rightOffsets.set(col.key, rightCursor);
        rightCursor += colWidths[col.key] ?? measuredWidths[col.key] ?? widths.get(col.key) ?? 140;
        firstRightKey = col.key;
      }
    }

    return {
      leftOffsets,
      rightOffsets,
      lastLeftKey,
      firstRightKey,
      dragW,
      expandW,
      selectW,
      actionsW,
    };
  }, [
    visibleColumns,
    colWidths,
    measuredWidths,
    allowRowReorder,
    showExpandCol,
    selectionMode,
    showRowActionsCol,
  ]);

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
      onColumnResize?.(col.key, nextWidth);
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
    const clamped = Math.min(maxW, Math.max(minW, next));
    setColWidths((prev) => ({ ...prev, [col.key]: clamped }));
    onColumnResize?.(col.key, clamped);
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
    setDragOverColKey(null);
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

  const isRemote = typeof totalCount === "number" || Boolean(onLoadData);

  const filteredRows = useMemo(() => {
    if (isRemote) return rows;
    const activeColFilters = Object.entries(colFilters).filter(([, v]) => v.trim() !== "");
    const activeCheckboxFilters = Object.entries(checkboxFilters).filter(([, arr]) => arr.length > 0);
    const activeAdvancedFilters = Object.entries(advancedFilters).filter(([, f]) =>
      isAdvancedFilterActive(f),
    );

    return rows.filter((row) => {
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

      for (const [colKey, advFilter] of activeAdvancedFilters) {
        const col = leafColumns.find((c) => c.key === colKey);
        const raw = col?.filterValue
          ? col.filterValue(row)
          : (row as Record<string, unknown>)[colKey];
        if (!matchesAdvancedFilter(raw, advFilter)) {
          return false;
        }
      }

      return true;
    });
  }, [isRemote, rows, colFilters, checkboxFilters, advancedFilters, leafColumns]);

  const sortedRows = useMemo(() => {
    if (isRemote || sorts.length === 0) return filteredRows;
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
  }, [isRemote, filteredRows, sorts, leafColumns]);

  const effectivePaginated = paginated && !virtualize;
  const effectiveTotal = isRemote ? (totalCount ?? sortedRows.length) : sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / Math.max(1, pageSize)));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const pagedRows =
    effectivePaginated && !isRemote
      ? sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize)
      : sortedRows;

  const onLoadDataRef = useRef(onLoadData);
  onLoadDataRef.current = onLoadData;
  const isFirstLoadDataRef = useRef(true);
  useEffect(() => {
    const loadData = onLoadDataRef.current;
    if (!loadData) return;
    if (isFirstLoadDataRef.current) {
      isFirstLoadDataRef.current = false;
      return;
    }
    loadData({
      page: safePage,
      pageSize,
      skip: (safePage - 1) * pageSize,
      sorts,
      colFilters,
      checkboxFilters,
      advancedFilters,
    });
  }, [
    safePage,
    pageSize,
    sorts,
    colFilters,
    checkboxFilters,
    advancedFilters,
  ]);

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

  const hasPinnedCols = visibleColumns.some((c) => Boolean(getColumnPinSide(c)));

  const updateScrollEdges = () => {
    const el = scrollWrapRef.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollWidth - el.clientWidth - el.scrollLeft > 1;
    setScrollEdges((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right },
    );
  };

  useEffect(() => {
    if (!hasPinnedCols) return;
    const measurePinned = () => {
      const next: Record<string, number> = {};
      for (const [k, el] of Object.entries(utilityHeaderRefs.current)) {
        if (!el) continue;
        const w = el.getBoundingClientRect().width;
        if (w > 0) next[k] = w;
      }
      for (const [k, el] of leafHeaderRefs.current.entries()) {
        const w = el.getBoundingClientRect().width;
        if (w > 0) next[k] = w;
      }
      if (Object.keys(next).length === 0) return;
      setMeasuredWidths((prev) => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(next);
        if (
          prevKeys.length === nextKeys.length &&
          nextKeys.every((k) => Math.abs((prev[k] ?? 0) - next[k]) < 0.5)
        ) {
          return prev;
        }
        return next;
      });
    };

    measurePinned();
    updateScrollEdges();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      measurePinned();
      updateScrollEdges();
    });
    if (scrollWrapRef.current) ro.observe(scrollWrapRef.current);
    for (const el of Object.values(utilityHeaderRefs.current)) {
      if (el) ro.observe(el);
    }
    for (const el of leafHeaderRefs.current.values()) {
      ro.observe(el);
    }
    return () => ro.disconnect();
  }, [hasPinnedCols, visibleColumns, allowRowReorder, showExpandCol, selectionMode, showRowActionsCol, density]);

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
    scrollEdges.left ? "dx-datagrid--scrolled-left" : "",
    scrollEdges.right ? "dx-datagrid--scrolled-right" : "",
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
  const expandColOffset = pinMeta.dragW;
  const selectColOffset = expandColOffset + pinMeta.expandW;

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
    const effectiveColFilterMode = col.filterMode ?? filterMode;
    const advLabel = col.filterLabel ?? (typeof col.header === "string" ? col.header : col.key);
    const headerContent = col.sortable ? (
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
            aria-label={`Sort by ${advLabel}`}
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
    );

    return (
      <th
        key={col.key}
        ref={(el) => {
          if (el) leafHeaderRefs.current.set(col.key, el);
          else leafHeaderRefs.current.delete(col.key);
        }}
        rowSpan={rowSpan > 1 ? rowSpan : undefined}
        aria-sort={ariaSort}
        title={col.headerTooltip}
        draggable={allowColumnReorder && !hasBandedHeaders}
        onDragStart={
          allowColumnReorder && !hasBandedHeaders ? () => setDragColKey(col.key) : undefined
        }
        onDragOver={
          allowColumnReorder && !hasBandedHeaders
            ? (e) => {
                e.preventDefault();
                if (dragColKey && dragColKey !== col.key) setDragOverColKey(col.key);
              }
            : undefined
        }
        onDragLeave={
          allowColumnReorder && !hasBandedHeaders
            ? () => setDragOverColKey((prev) => (prev === col.key ? null : prev))
            : undefined
        }
        onDragEnd={
          allowColumnReorder && !hasBandedHeaders
            ? () => {
                setDragColKey(null);
                setDragOverColKey(null);
              }
            : undefined
        }
        onDrop={allowColumnReorder && !hasBandedHeaders ? () => handleColumnDrop(col.key) : undefined}
        className={`${col.headerClassName ?? ""} ${
          allowColumnReorder && !hasBandedHeaders ? "dx-datagrid__th--reorderable" : ""
        } ${
          allowColumnReorder && !hasBandedHeaders && dragOverColKey === col.key
            ? "dx-datagrid__th--drag-over"
            : ""
        } ${pinned.className}`.trim()}
        style={{
          width: colWidths[col.key] ?? col.width,
          minWidth: col.minWidth,
          maxWidth: col.maxWidth,
          textAlign: col.align,
          ...pinned.style,
        }}
      >
        {col.filterable ? (
          <div className="dx-datagrid__header-cell-inner">
            {headerContent}
            {!col.filterRender && effectiveColFilterMode === "advanced" ? (
              <DataGridFilterPopover
                label={advLabel}
                filter={advancedFilters[col.key]}
                onApply={(nextFilter) => {
                  setAdvancedFilters((prev) => {
                    const next = { ...prev };
                    if (nextFilter) next[col.key] = nextFilter;
                    else delete next[col.key];
                    return next;
                  });
                  setPage(1);
                }}
              />
            ) : (
              (() => {
                const value = colFilters[col.key] ?? "";
                const handleChange = (val: string) => {
                  setColFilters((prev) => ({ ...prev, [col.key]: val }));
                  setPage(1);
                };
                const distinctVals = distinctColumnValues.get(col.key) ?? [];
                const selectedVals = checkboxFilters[col.key] ?? [];
                const isMenuOpen = openCheckboxFilterKey === col.key;
                const menuId = `${gridId}-col-filter-${col.key}`;
                const isActive =
                  effectiveColFilterMode === "checkboxList" && !col.filterRender
                    ? selectedVals.length > 0
                    : value.trim() !== "";

                return (
                  <span className="dx-datagrid__adv-filter">
                    <button
                      ref={(el) => {
                        if (el) cbFilterTriggerRefs.current.set(col.key, el);
                        else cbFilterTriggerRefs.current.delete(col.key);
                      }}
                      type="button"
                      className={`dx-datagrid__filter-trigger ${
                        isActive ? "dx-datagrid__filter-trigger--active" : ""
                      }`.trim()}
                      aria-expanded={isMenuOpen}
                      aria-haspopup="true"
                      aria-controls={menuId}
                      aria-label={`Filter ${advLabel}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenCheckboxFilterKey((prev) => (prev === col.key ? null : col.key));
                      }}
                    >
                      <Icon name="filter_alt" size={14} />
                    </button>
                    {isMenuOpen ? (
                      <div
                        ref={cbFilterMenuRef}
                        id={menuId}
                        className={
                          effectiveColFilterMode === "checkboxList" && !col.filterRender
                            ? "dx-datagrid__cb-filter-menu"
                            : "dx-datagrid__filter-popover"
                        }
                        role="group"
                        aria-label={`Filter options for ${advLabel}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {col.filterRender ? (
                          col.filterRender(value, handleChange)
                        ) : effectiveColFilterMode === "checkboxList" ? (
                          <>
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
                                  <CheckBox
                                    key={opt}
                                    checked={checked}
                                    label={opt || "(Empty)"}
                                    className="dx-datagrid__picker-item"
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
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="dx-datagrid__filter-popover-title">Filter</div>
                            <input
                              type="search"
                              autoFocus
                              value={value}
                              onChange={(e) => handleChange(e.target.value)}
                              placeholder={`Filter ${advLabel}…`}
                              aria-label={`Filter ${advLabel} input`}
                              className="dx-input dx-datagrid__filter-input"
                            />
                            <div className="dx-datagrid__filter-popover-footer">
                              <Button
                                size="sm"
                                onClick={() => {
                                  handleChange("");
                                  setOpenCheckboxFilterKey(null);
                                  cbFilterTriggerRefs.current.get(col.key)?.focus();
                                }}
                              >
                                Clear
                              </Button>
                              <Button
                                size="sm"
                                variant="filled"
                                severity="primary"
                                onClick={() => {
                                  setOpenCheckboxFilterKey(null);
                                  cbFilterTriggerRefs.current.get(col.key)?.focus();
                                }}
                              >
                                Done
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    ) : null}
                  </span>
                );
              })()
            )}
          </div>
        ) : (
          headerContent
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
              {selectionMode === "single" ? (
                <input
                  type="radio"
                  checked={isSelected}
                  onChange={() => toggleRow(key)}
                  aria-label={`Select row ${key}`}
                />
              ) : (
                <CheckBox
                  checked={isSelected}
                  onChange={() => toggleRow(key)}
                  aria-label={`Select row ${key}`}
                />
              )}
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

      {allowColumnPicking || exportable ? (
        <div className="dx-filter-bar dx-datagrid__toolbar">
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
                  ref={pickerTriggerRef}
                  size="sm"
                  aria-expanded={pickerOpen}
                  aria-haspopup="true"
                  onClick={() => setPickerOpen((v) => !v)}
                >
                  <Icon name="view_column" size={14} />
                  {`Columns (${visibleColumns.length}/${orderedColumns.length})`}
                </Button>
                {pickerOpen ? (
                  <div
                    ref={pickerMenuRef}
                    className="dx-datagrid__picker-menu"
                    role="group"
                    aria-label="Columns"
                  >
                    <div className="dx-datagrid__picker-actions">
                      <button
                        type="button"
                        className="dx-datagrid__picker-link"
                        onClick={() => setHiddenCols(new Set())}
                      >
                        Show all
                      </button>
                      <button
                        type="button"
                        className="dx-datagrid__picker-link"
                        onClick={() => {
                          setHiddenCols(
                            new Set(
                              leafColumns.filter((c) => c.visible === false).map((c) => c.key),
                            ),
                          );
                        }}
                      >
                        Reset
                      </button>
                    </div>
                    {orderedColumns.map((col) => {
                      const checked = !hiddenCols.has(col.key);
                      const label = typeof col.header === "string" ? col.header : col.key;
                      return (
                        <CheckBox
                          key={col.key}
                          checked={checked}
                          label={label}
                          className="dx-datagrid__picker-item"
                          onChange={() => toggleColumnVisibility(col.key)}
                        />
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
          onScroll={(e) => {
            if (virtualize) setScrollTop(e.currentTarget.scrollTop);
            if (hasPinnedCols) updateScrollEdges();
          }}
        >
          <table
            ref={tableRef}
            className={tableClasses}
            role={selectionMode !== "none" ? "grid" : undefined}
            aria-label={rest["aria-label"] ?? ariaLabel}
          >
            <thead>
              {headerMatrix ? (
                headerMatrix.map((rowCells, levelIdx) => (
                  <tr key={`hdr-lvl-${levelIdx}`}>
                    {levelIdx === 0 && allowRowReorder ? (
                      <th
                        rowSpan={headerRowCount}
                        ref={(el) => { utilityHeaderRefs.current.__drag = el; }}
                        className="dx-datagrid__drag-col dx-datagrid__cell--pinned-left"
                        style={{ insetInlineStart: dragColOffset }}
                      />
                    ) : null}
                    {levelIdx === 0 && showExpandCol ? (
                      <th
                        rowSpan={headerRowCount}
                        ref={(el) => { utilityHeaderRefs.current.__expand = el; }}
                        className="dx-datagrid__expand-col dx-datagrid__cell--pinned-left"
                        style={{ insetInlineStart: expandColOffset }}
                      />
                    ) : null}
                    {levelIdx === 0 && selectionMode !== "none" ? (
                      <th
                        rowSpan={headerRowCount}
                        ref={(el) => { utilityHeaderRefs.current.__select = el; }}
                        className="dx-datagrid__select-col dx-datagrid__cell--pinned-left"
                        style={{ insetInlineStart: selectColOffset }}
                      >
                        {selectionMode === "multiple" ? (
                          <CheckBox
                            checked={allVisibleSelected}
                            indeterminate={someVisibleSelected}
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
                        ref={(el) => { utilityHeaderRefs.current.__actions = el; }}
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
                      ref={(el) => { utilityHeaderRefs.current.__drag = el; }}
                        className="dx-datagrid__drag-col dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: dragColOffset }}
                    />
                  ) : null}
                  {showExpandCol ? (
                    <th
                      ref={(el) => { utilityHeaderRefs.current.__expand = el; }}
                        className="dx-datagrid__expand-col dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: expandColOffset }}
                    />
                  ) : null}
                  {selectionMode !== "none" ? (
                    <th
                      ref={(el) => { utilityHeaderRefs.current.__select = el; }}
                        className="dx-datagrid__select-col dx-datagrid__cell--pinned-left"
                      style={{ insetInlineStart: selectColOffset }}
                    >
                      {selectionMode === "multiple" ? (
                        <CheckBox
                          checked={allVisibleSelected}
                          indeterminate={someVisibleSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all visible rows"
                        />
                      ) : null}
                    </th>
                  ) : null}
                  {visibleColumns.map((col) => renderLeafHeaderCell(col))}
                  {showRowActionsCol ? (
                    <th
                      ref={(el) => { utilityHeaderRefs.current.__actions = el; }}
                        className="dx-datagrid__actions-col dx-datagrid__cell--pinned-right"
                      style={{ insetInlineEnd: 0 }}
                    >
                      Actions
                    </th>
                  ) : null}
                </tr>
              )}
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

      {effectivePaginated && effectiveTotal > 0 ? (
        <Pager
          total={effectiveTotal}
          page={safePage}
          pageSize={pageSize}
          onPageChange={setPage}
          pageSizeOptions={Array.from(new Set([...pageSizeOptions, pageSize])).sort((a, b) => a - b)}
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
