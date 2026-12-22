import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import type { FilterCaseSensitivity, StringFilterOperator } from "./AutoComplete.js";

export type DropDownDataGridSize = "xs" | "sm" | "md" | "lg";

export interface DropDownDataGridHandle {
  open: () => void;
  close: () => void;
  toggle: () => void;
  focus: () => void;
}

export interface DropDownDataGridLoadArgs {
  query: string;
  page: number;
  pageSize?: number;
  sort?: { key: string; dir: "asc" | "desc" } | null;
}

export interface DropDownDataGridColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  width?: string | number;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  sortValue?: (row: T) => string | number;
}

export interface DropDownDataGridProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  rows: T[];
  columns: DropDownDataGridColumn<T>[];
  getRowKey: (row: T) => string;
  getRowLabel: (row: T) => string;
  value?: string | null;
  multiple?: boolean;
  values?: string[];
  clearable?: boolean;
  allowSelectAll?: boolean;
  selectAllText?: string;
  separator?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  showPagingSummary?: boolean;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  size?: DropDownDataGridSize;
  allowSorting?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
  filterOperator?: StringFilterOperator;
  filterCaseSensitivity?: FilterCaseSensitivity;
  filterDelay?: number;
  loadData?: (
    args: DropDownDataGridLoadArgs,
  ) => Promise<{ rows: T[]; total?: number } | T[]> | { rows: T[]; total?: number } | T[];
  isLoading?: boolean;
  loadingTemplate?: ReactNode;
  density?: "default" | "compact";
  gridLines?: "default" | "both" | "horizontal" | "vertical" | "none";
  chips?: boolean;
  maxSelectedLabels?: number;
  selectedItemsText?: string;
  renderValue?: (selected: T | T[]) => ReactNode;
  headerTemplate?: ReactNode;
  emptyTemplate?: ReactNode;
  footerTemplate?: ReactNode;
  popupStyle?: CSSProperties;
  onOpen?: () => void;
  onClose?: () => void;
  onChange?: (key: string | null, row: T | null) => void;
  onValuesChange?: (keys: string[], rows: T[]) => void;
}

function matchText(
  candidate: string,
  query: string,
  operator: StringFilterOperator,
  caseSensitivity: FilterCaseSensitivity,
): boolean {
  const a = caseSensitivity === "caseSensitive" ? candidate : candidate.toLowerCase();
  const b = caseSensitivity === "caseSensitive" ? query : query.toLowerCase();
  if (operator === "startsWith") return a.startsWith(b);
  if (operator === "endsWith") return a.endsWith(b);
  return a.includes(b);
}

function DropDownDataGridInner<T>(
  {
    rows,
    columns,
    getRowKey,
    getRowLabel,
    value = null,
    multiple = false,
    values = [],
    clearable = false,
    allowSelectAll = false,
    selectAllText = "Select all",
    separator = ", ",
    pageSize: initialPageSize,
    pageSizeOptions,
    showPagingSummary = false,
    placeholder = "Select record…",
    disabled = false,
    readOnly = false,
    visible = true,
    size = "lg",
    allowSorting = false,
    showSearch = true,
    searchPlaceholder = "Search…",
    filterOperator = "contains",
    filterCaseSensitivity = "caseInsensitive",
    filterDelay = 300,
    loadData,
    isLoading = false,
    loadingTemplate,
    density = "default",
    gridLines = "default",
    chips = true,
    maxSelectedLabels = 4,
    selectedItemsText,
    renderValue,
    headerTemplate,
    emptyTemplate,
    footerTemplate,
    popupStyle,
    onOpen,
    onClose,
    onChange,
    onValuesChange,
    className = "",
    style,
    ...rest
  }: DropDownDataGridProps<T>,
  ref: ForwardedRef<DropDownDataGridHandle>,
) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | undefined>(initialPageSize);
  const [sortState, setSortState] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const [remoteRows, setRemoteRows] = useState<T[] | null>(null);
  const [remoteTotal, setRemoteTotal] = useState<number | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; minWidth: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLTableRowElement | null>>([]);
  const selectedRowCacheRef = useRef<Map<string, T>>(new Map());
  const wasOpenRef = useRef(false);
  const gridId = useId();

  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        if (!disabled && !readOnly) setOpen(true);
      },
      close: () => setOpen(false),
      toggle: () => {
        if (!disabled && !readOnly) setOpen((v) => !v);
      },
      focus: () => triggerRef.current?.focus(),
    }),
    [disabled, readOnly],
  );

  useEffect(() => {
    setPageSize(initialPageSize);
  }, [initialPageSize]);

  useEffect(() => {
    setPage(1);
  }, [query, pageSize]);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      onOpen?.();
    } else if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      onClose?.();
    }
  }, [open, onOpen, onClose]);

  useEffect(() => {
    if (!open || !showSearch) return;
    const raf = window.requestAnimationFrame(() => {
      searchRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, showSearch]);

  useEffect(() => {
    if (!loadData || !open) return;
    let cancelled = false;
    setRemoteLoading(true);
    const delay = Math.max(0, filterDelay);
    const run = () => {
      Promise.resolve(loadData({ query, page, pageSize, sort: sortState }))
        .then((res) => {
          if (cancelled) return;
          if (Array.isArray(res)) {
            setRemoteRows(res);
            setRemoteTotal(res.length);
          } else {
            setRemoteRows(res.rows);
            setRemoteTotal(res.total ?? res.rows.length);
          }
          setRemoteLoading(false);
        })
        .catch(() => {
          if (!cancelled) {
            setRemoteRows([]);
            setRemoteTotal(0);
            setRemoteLoading(false);
          }
        });
    };
    if (delay === 0) {
      run();
      return () => {
        cancelled = true;
      };
    }
    const timer = window.setTimeout(run, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [loadData, open, query, page, pageSize, sortState, filterDelay]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const minWidth = Math.min(Math.max(340, rect.width), Math.max(0, window.innerWidth - 16));
      const panelHeight = panelRef.current?.offsetHeight || 280;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const flipAbove = spaceBelow < panelHeight + 8 && spaceAbove > spaceBelow;
      const top = flipAbove ? Math.max(8, rect.top - panelHeight - 4) : rect.bottom + 4;
      const maxLeft = Math.max(8, window.innerWidth - minWidth - 8);
      const left = Math.max(8, Math.min(rect.left, maxLeft));
      setPos({
        top,
        left,
        minWidth,
      });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, query, page, pageSize, remoteRows]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const effectiveRows = useMemo(() => (loadData && remoteRows ? remoteRows : rows), [loadData, remoteRows, rows]);
  const loading = Boolean(isLoading || remoteLoading);

  const selectedRow = !multiple
    ? (effectiveRows.find((r) => getRowKey(r) === value) ?? rows.find((r) => getRowKey(r) === value) ?? null)
    : null;
  const selectedRows = useMemo(() => {
    if (!multiple) return [];
    const byKey = new Map<string, T>();
    for (const r of rows) byKey.set(getRowKey(r), r);
    for (const r of effectiveRows) byKey.set(getRowKey(r), r);
    for (const k of values) {
      const live = byKey.get(k);
      if (live !== undefined) {
        selectedRowCacheRef.current.set(k, live);
      }
    }
    return values
      .map((k) => byKey.get(k) ?? selectedRowCacheRef.current.get(k))
      .filter((r): r is T => r !== undefined);
  }, [multiple, rows, effectiveRows, values, getRowKey]);

  const filtered = useMemo(() => {
    if (loadData) return effectiveRows;
    const q = query.trim();
    if (!q) return effectiveRows;
    return effectiveRows.filter((r) => {
      if (matchText(getRowLabel(r), q, filterOperator, filterCaseSensitivity)) return true;
      if (r && typeof r === "object") {
        for (const val of Object.values(r as Record<string, unknown>)) {
          if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
            if (matchText(String(val), q, filterOperator, filterCaseSensitivity)) return true;
          }
        }
      }
      return false;
    });
  }, [loadData, effectiveRows, query, getRowLabel, filterOperator, filterCaseSensitivity]);

  const sorted = useMemo(() => {
    if (loadData || !sortState) return filtered;
    const col = columns.find((c) => c.key === sortState.key);
    if (!col) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const va = col.sortValue
        ? col.sortValue(a)
        : ((a as Record<string, unknown>)?.[col.key] as string | number | undefined) ?? "";
      const vb = col.sortValue
        ? col.sortValue(b)
        : ((b as Record<string, unknown>)?.[col.key] as string | number | undefined) ?? "";
      const cmp =
        typeof va === "number" && typeof vb === "number"
          ? va - vb
          : String(va).localeCompare(String(vb), undefined, { numeric: true });
      return sortState.dir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [loadData, filtered, sortState, columns]);

  const totalCount = loadData ? (remoteTotal ?? sorted.length) : sorted.length;
  const totalPages =
    pageSize && pageSize > 0 ? Math.max(1, Math.ceil(totalCount / pageSize)) : 1;
  const safePage = Math.min(page, totalPages);
  const pageRows =
    !loadData && pageSize && pageSize > 0
      ? sorted.slice((safePage - 1) * pageSize, safePage * pageSize)
      : sorted;

  useEffect(() => {
    rowRefs.current.length = pageRows.length;
  }, [pageRows.length]);

  const allFilteredKeys = useMemo(() => sorted.map((r) => getRowKey(r)), [sorted, getRowKey]);
  const allSelected =
    multiple &&
    allFilteredKeys.length > 0 &&
    allFilteredKeys.every((k) => values.includes(k));

  const toggleSelectAll = useCallback(() => {
    if (!multiple || !allowSelectAll) return;
    const byKey = new Map<string, T>();
    for (const r of rows) byKey.set(getRowKey(r), r);
    for (const r of effectiveRows) byKey.set(getRowKey(r), r);
    for (const r of sorted) byKey.set(getRowKey(r), r);
    const nextKeys = allSelected
      ? values.filter((k) => !allFilteredKeys.includes(k))
      : Array.from(new Set([...values, ...allFilteredKeys]));
    const nextRows = nextKeys
      .map((k) => byKey.get(k) ?? selectedRowCacheRef.current.get(k))
      .filter((r): r is T => r !== undefined);
    onValuesChange?.(nextKeys, nextRows);
  }, [multiple, allowSelectAll, allSelected, allFilteredKeys, values, rows, effectiveRows, sorted, getRowKey, onValuesChange]);

  const toggleSort = (col: DropDownDataGridColumn<T>) => {
    const isColSortable = col.sortable ?? allowSorting;
    if (!isColSortable) return;
    setSortState((prev) => {
      if (!prev || prev.key !== col.key) return { key: col.key, dir: "asc" };
      if (prev.dir === "asc") return { key: col.key, dir: "desc" };
      return null;
    });
  };

  const toggleMulti = (key: string) => {
    const nextKeys = values.includes(key)
      ? values.filter((k) => k !== key)
      : [...values, key];
    const byKey = new Map<string, T>();
    for (const r of rows) byKey.set(getRowKey(r), r);
    for (const r of effectiveRows) byKey.set(getRowKey(r), r);
    for (const r of sorted) byKey.set(getRowKey(r), r);
    const nextRows = nextKeys
      .map((k) => byKey.get(k) ?? selectedRowCacheRef.current.get(k))
      .filter((r): r is T => r !== undefined);
    onValuesChange?.(nextKeys, nextRows);
  };

  const clearSelection = () => {
    if (multiple) onValuesChange?.([], []);
    else onChange?.(null, null);
  };

  if (!visible) return null;

  const handleRowKeyDown = (
    e: ReactKeyboardEvent<HTMLTableRowElement>,
    idx: number,
    selectRow: () => void,
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectRow();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(pageRows.length - 1, idx + 1);
      rowRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = Math.max(0, idx - 1);
      rowRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      rowRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      rowRefs.current[pageRows.length - 1]?.focus();
    } else if ((e.key === "PageDown" || e.key === "ArrowRight") && totalPages > 1) {
      e.preventDefault();
      setPage((p) => Math.min(totalPages, p + 1));
    } else if ((e.key === "PageUp" || e.key === "ArrowLeft") && totalPages > 1) {
      e.preventDefault();
      setPage((p) => Math.max(1, p - 1));
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && multiple && allowSelectAll) {
      e.preventDefault();
      toggleSelectAll();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled || readOnly) return;
    if (e.altKey && e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
    } else if (e.altKey && e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((v) => !v);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else rowRefs.current[0]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else rowRefs.current[Math.max(0, pageRows.length - 1)]?.focus();
    } else if ((e.key === "Delete" || e.key === "Backspace") && clearable && hasSelection) {
      e.preventDefault();
      clearSelection();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && multiple && allowSelectAll) {
      e.preventDefault();
      toggleSelectAll();
    } else if (e.key === "Tab" && open) {
      setOpen(false);
    }
  };

  const hasSelection = multiple ? selectedRows.length > 0 : Boolean(selectedRow);
  const showClear = Boolean(clearable && hasSelection && !disabled && !readOnly);
  const showInlineChips =
    multiple && chips && selectedRows.length > 0 && selectedRows.length <= maxSelectedLabels;
  const sizeClass =
    size === "xs"
      ? "dx-input--xs"
      : size === "sm"
        ? "dx-input--sm"
        : size === "md"
          ? "dx-input--md"
          : "";

  const formatSummaryText = (): string => {
    if (multiple) {
      if (selectedRows.length === 0) return placeholder;
      if (selectedRows.length > maxSelectedLabels) {
        return selectedItemsText
          ? selectedItemsText.replace("{0}", String(selectedRows.length))
          : `${selectedRows.length} items selected`;
      }
      return selectedRows.map((r) => getRowLabel(r)).join(separator);
    }
    return selectedRow ? getRowLabel(selectedRow) : placeholder;
  };

  const formatMultiDisplay = (): ReactNode => {
    if (selectedRows.length === 0) return placeholder;
    if (renderValue) return renderValue(selectedRows);
    if (selectedRows.length > maxSelectedLabels) {
      return selectedItemsText
        ? selectedItemsText.replace("{0}", String(selectedRows.length))
        : `${selectedRows.length} items selected`;
    }
    return selectedRows.map((r) => getRowLabel(r)).join(separator);
  };

  const tableClasses = [
    "dx-table",
    density === "compact" ? "dx-ddg__table--compact" : "",
    gridLines !== "default" ? `dx-ddg__table--lines-${gridLines}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const showPager = Boolean(
    (pageSize && pageSize > 0 && (totalPages > 1 || showPagingSummary)) ||
      (pageSizeOptions && pageSizeOptions.length > 0),
  );

  const startIdx = totalCount === 0 ? 0 : pageSize ? (safePage - 1) * pageSize + 1 : 1;
  const endIdx = pageSize ? Math.min(totalCount, safePage * pageSize) : totalCount;
  const totalColSpan = columns.length + (multiple ? 1 : 0);

  const panel = (
    <div
      ref={panelRef}
      className="dx-dropdown-panel dx-dropdown-panel--portal dx-ddg__panel"
      style={{
        ...(pos
          ? { top: pos.top, left: pos.left, minWidth: pos.minWidth }
          : { top: -9999, left: -9999, visibility: "hidden" }),
        ...popupStyle,
      }}
    >
      {headerTemplate ? <div className="dx-dropdown__header">{headerTemplate}</div> : null}
      {showSearch ? (
        <div className="dx-filter-bar">
          <div className="dx-search-field">
            <Icon name="search" size={15} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && pageRows.length > 0) {
                  e.preventDefault();
                  rowRefs.current[0]?.focus();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setOpen(false);
                  triggerRef.current?.focus();
                }
              }}
              placeholder={searchPlaceholder}
              aria-label="Search records"
              className="dx-search-field__input"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                className="dx-ddg__search-clear"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
              >
                <Icon name="close" size={13} />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="dx-ddg__scroll">
        <table
          id={gridId}
          role="grid"
          aria-multiselectable={multiple || undefined}
          className={tableClasses}
        >
          <thead>
            <tr>
              {multiple ? (
                <th className="dx-ddg__check-col">
                  {allowSelectAll ? (
                    <input
                      type="checkbox"
                      aria-label={selectAllText}
                      checked={allSelected}
                      onChange={toggleSelectAll}
                    />
                  ) : null}
                </th>
              ) : null}
              {columns.map((c) => {
                const isSortable = c.sortable ?? allowSorting;
                const activeSort = sortState?.key === c.key ? sortState.dir : null;
                const colStyle: CSSProperties | undefined =
                  c.width !== undefined
                    ? { width: typeof c.width === "number" ? `${c.width}px` : c.width }
                    : undefined;
                const alignClass = c.align ? `dx-ddg__align-${c.align}` : "";
                return (
                  <th
                    key={c.key}
                    style={colStyle}
                    aria-sort={
                      activeSort === "asc"
                        ? "ascending"
                        : activeSort === "desc"
                          ? "descending"
                          : undefined
                    }
                    className={`${alignClass} ${isSortable ? "dx-ddg__th--sortable" : ""}`.trim()}
                  >
                    {isSortable ? (
                      <button
                        type="button"
                        className="dx-ddg__sort-btn"
                        onClick={() => toggleSort(c)}
                      >
                        <span>{c.header}</span>
                        <Icon
                          name={
                            activeSort === "asc"
                              ? "arrow_upward"
                              : activeSort === "desc"
                                ? "arrow_downward"
                                : "unfold_more"
                          }
                          size={13}
                        />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={totalColSpan} className="dx-dropdown__empty">
                  {loadingTemplate ?? "Loading…"}
                </td>
              </tr>
            ) : (
              <>
                {pageRows.map((row, idx) => {
                  const key = getRowKey(row);
                  const isSelected = multiple ? values.includes(key) : key === value;
                  const selectRow = () => {
                    if (multiple) {
                      toggleMulti(key);
                    } else {
                      onChange?.(key, row);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }
                  };
                  return (
                    <tr
                      key={key}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      role="row"
                      tabIndex={0}
                      aria-selected={isSelected}
                      onClick={selectRow}
                      onKeyDown={(e) => handleRowKeyDown(e, idx, selectRow)}
                      className={`dx-ddg__row ${isSelected ? "dx-ddg__row--selected" : ""}`.trim()}
                    >
                      {multiple ? (
                        <td className="dx-ddg__check-col">
                          <span
                            aria-hidden="true"
                            className={`dx-dropdown__checkbox ${isSelected ? "dx-dropdown__checkbox--checked" : ""}`.trim()}
                          >
                            {isSelected ? <Icon name="check" size={12} /> : null}
                          </span>
                        </td>
                      ) : null}
                      {columns.map((c) => (
                        <td
                          key={c.key}
                          className={c.align ? `dx-ddg__align-${c.align}` : undefined}
                        >
                          {c.render(row)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={totalColSpan} className="dx-dropdown__empty">
                      {emptyTemplate ?? "No matches"}
                    </td>
                  </tr>
                ) : null}
              </>
            )}
          </tbody>
        </table>
      </div>
      {showPager ? (
        <div className="dx-ddg__pager">
          <div className="dx-ddg__pager-controls">
            {pageSize && pageSize > 0 && totalPages > 1 ? (
              <>
                <button
                  type="button"
                  className="dx-btn dx-btn--sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </button>
                <span className="dx-ddg__page-info">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  className="dx-btn dx-btn--sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </>
            ) : null}
          </div>
          <div className="dx-ddg__pager-controls">
            {showPagingSummary ? (
              <span className="dx-ddg__summary">
                {startIdx}–{endIdx} of {totalCount}
              </span>
            ) : null}
            {pageSizeOptions && pageSizeOptions.length > 0 ? (
              <select
                aria-label="Rows per page"
                className="dx-ddg__page-size"
                value={pageSize ?? pageSizeOptions[0]}
                onChange={(e) => setPageSize(Number(e.target.value))}
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt} / page
                  </option>
                ))}
              </select>
            ) : null}
          </div>
        </div>
      ) : null}
      {footerTemplate ? <div className="dx-dropdown__footer">{footerTemplate}</div> : null}
    </div>
  );

  return (
    <div ref={rootRef} className={`dx-dropdown ${className}`.trim()} style={style} {...rest}>
      <div className="dx-dropdown__control">
        <div
          ref={triggerRef}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          aria-haspopup="grid"
          aria-expanded={open}
          aria-controls={open ? gridId : undefined}
          aria-label={formatSummaryText()}
          onClick={() => {
            if (!disabled && !readOnly) setOpen((v) => !v);
          }}
          onKeyDown={handleTriggerKeyDown}
          className={`dx-input ${sizeClass} dx-dropdown__trigger ${showInlineChips ? "dx-dropdown__trigger--chips" : ""} ${showClear ? "dx-dropdown__trigger--clearable" : ""} ${disabled ? "dx-dropdown__trigger--disabled" : ""}`.trim()}
        >
          {showInlineChips ? (
            <div className="dx-dropdown__chips-inline">
              {selectedRows.map((row) => {
                const key = getRowKey(row);
                const label = getRowLabel(row);
                return (
                  <span key={key} className="dx-chip dx-chip--xs">
                    <span>{label}</span>
                    {!disabled && !readOnly ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={`Remove ${label}`}
                        className="dx-chip__remove"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMulti(key);
                        }}
                      >
                        <Icon name="close" size={11} />
                      </button>
                    ) : null}
                  </span>
                );
              })}
            </div>
          ) : (
            <span
              className={`dx-dropdown__value ${hasSelection ? "" : "dx-dropdown__value--placeholder"}`.trim()}
            >
              {multiple
                ? formatMultiDisplay()
                : selectedRow
                  ? renderValue
                    ? renderValue(selectedRow)
                    : getRowLabel(selectedRow)
                  : placeholder}
            </span>
          )}
          <span className="dx-dropdown__actions">
            <Icon name="keyboard_arrow_down" size={14} />
          </span>
        </div>
        {showClear ? (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={clearSelection}
            className="dx-dropdown__clear"
          >
            <Icon name="close" size={13} />
          </button>
        ) : null}
      </div>

      {open && !disabled && !readOnly && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}

export const DropDownDataGrid = forwardRef(DropDownDataGridInner) as <T>(
  props: DropDownDataGridProps<T> & { ref?: Ref<DropDownDataGridHandle> },
) => ReactElement | null;

(DropDownDataGrid as { displayName?: string }).displayName = "DropDownDataGrid";
