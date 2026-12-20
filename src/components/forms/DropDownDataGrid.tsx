import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { ChevronDown, Close } from "../fundamentals/Icons.js";

export interface DropDownDataGridColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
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
  pageSize?: number;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  onChange?: (key: string | null, row: T | null) => void;
  onValuesChange?: (keys: string[], rows: T[]) => void;
}

export function DropDownDataGrid<T>({
  rows,
  columns,
  getRowKey,
  getRowLabel,
  value = null,
  multiple = false,
  values = [],
  clearable = false,
  pageSize,
  placeholder = "Select record…",
  disabled = false,
  readOnly = false,
  onChange,
  onValuesChange,
  className = "",
  style,
  ...rest
}: DropDownDataGridProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pos, setPos] = useState<{ top: number; left: number; minWidth: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gridId = useId();

  useEffect(() => {
    setPage(1);
  }, [query]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({
        top: rect.bottom + 4,
        left: Math.min(rect.left, Math.max(8, window.innerWidth - Math.max(320, rect.width) - 8)),
        minWidth: Math.max(320, rect.width),
      });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open]);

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

  const selectedRow = !multiple ? (rows.find((r) => getRowKey(r) === value) ?? null) : null;
  const selectedRows = useMemo(
    () => (multiple ? rows.filter((r) => values.includes(getRowKey(r))) : []),
    [multiple, rows, values, getRowKey],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      if (getRowLabel(r).toLowerCase().includes(q)) return true;
      if (r && typeof r === "object") {
        for (const val of Object.values(r as Record<string, unknown>)) {
          if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
            if (String(val).toLowerCase().includes(q)) return true;
          }
        }
      }
      return false;
    });
  }, [rows, query, getRowLabel]);

  const totalPages = pageSize && pageSize > 0 ? Math.max(1, Math.ceil(filtered.length / pageSize)) : 1;
  const safePage = Math.min(page, totalPages);
  const pageRows =
    pageSize && pageSize > 0
      ? filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
      : filtered;

  const toggleMulti = (key: string) => {
    const nextKeys = values.includes(key)
      ? values.filter((k) => k !== key)
      : [...values, key];
    const nextRows = rows.filter((r) => nextKeys.includes(getRowKey(r)));
    onValuesChange?.(nextKeys, nextRows);
  };

  const hasSelection = multiple ? selectedRows.length > 0 : Boolean(selectedRow);
  const showClear = Boolean(clearable && hasSelection && !disabled && !readOnly);

  const panel = (
    <div
      ref={panelRef}
      className="ui-dropdown-panel ui-dropdown-panel--portal ui-ddg__panel"
      style={
        pos
          ? { top: pos.top, left: pos.left, minWidth: pos.minWidth }
          : { top: -9999, left: -9999, visibility: "hidden" }
      }
    >
      <div className="ui-filter-bar">
        <div className="ui-search-field">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            aria-label="Search records"
            className="ui-search-field__input"
          />
        </div>
      </div>
      <div className="ui-ddg__scroll">
        <table id={gridId} role="grid" aria-multiselectable={multiple || undefined} className="ui-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row) => {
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
                  role="row"
                  tabIndex={0}
                  aria-selected={isSelected}
                  onClick={selectRow}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectRow();
                    }
                  }}
                  className={`ui-ddg__row ${isSelected ? "ui-ddg__row--selected" : ""}`.trim()}
                >
                  {columns.map((c) => (
                    <td key={c.key}>{c.render(row)}</td>
                  ))}
                </tr>
              );
            })}
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="ui-dropdown__empty">
                  No matches
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {pageSize && pageSize > 0 && totalPages > 1 ? (
        <div className="ui-ddg__pager">
          <button
            type="button"
            className="ui-btn ui-btn--sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span className="ui-ddg__page-info">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            className="ui-btn ui-btn--sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div ref={rootRef} className={`ui-dropdown ${className}`.trim()} style={style} {...rest}>
      <div className="ui-dropdown__control">
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-readonly={readOnly || undefined}
          aria-haspopup="grid"
          aria-expanded={open}
          aria-controls={open ? gridId : undefined}
          onClick={() => {
            if (!disabled && !readOnly) setOpen((v) => !v);
          }}
          className={`ui-input ui-dropdown__trigger ${showClear ? "ui-dropdown__trigger--clearable" : ""}`.trim()}
        >
          <span
            className={`ui-dropdown__value ${hasSelection ? "" : "ui-dropdown__value--placeholder"}`.trim()}
          >
            {multiple
              ? selectedRows.length > 0
                ? `${selectedRows.length} selected`
                : placeholder
              : selectedRow
                ? getRowLabel(selectedRow)
                : placeholder}
          </span>
          <span className="ui-dropdown__actions">
            <ChevronDown size={14} />
          </span>
        </button>
        {showClear ? (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={() => {
              if (multiple) onValuesChange?.([], []);
              else onChange?.(null, null);
            }}
            className="ui-dropdown__clear"
          >
            <Close size={13} />
          </button>
        ) : null}
      </div>

      {multiple && selectedRows.length > 0 ? (
        <div className="ui-dropdown__chips">
          {selectedRows.map((row) => {
            const key = getRowKey(row);
            const label = getRowLabel(row);
            return (
              <span key={key} className="ui-chip ui-chip--sm">
                <span>{label}</span>
                {!disabled && !readOnly ? (
                  <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    className="ui-chip__remove"
                    onClick={() => toggleMulti(key)}
                  >
                    <Close size={11} />
                  </button>
                ) : null}
              </span>
            );
          })}
        </div>
      ) : null}

      {open && !disabled && !readOnly && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
