import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ProgressBarCircular } from "../feedback/ProgressBarCircular.js";
import { Icon } from "../fundamentals/Icon.js";

export type ListBoxFilterOperator = "contains" | "startsWith" | "endsWith" | "equals";
export type ListBoxSize = "sm" | "md" | "lg";

export interface ListBoxOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface ListBoxProps<T = string> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: ListBoxOption<T>[];
  value: T | T[] | null;
  multiple?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  filterOperator?: ListBoxFilterOperator;
  filterCaseSensitivity?: "default" | "caseInsensitive";
  filterValue?: string;
  onFilterChange?: (query: string) => void;
  selectAll?: boolean;
  selectAllLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  size?: ListBoxSize;
  emptyText?: string;
  emptyTemplate?: ReactNode;
  loadData?: (query: string) => void | Promise<void>;
  isLoading?: boolean;
  allowVirtualization?: boolean;
  itemHeight?: number;
  maxHeight?: number;
  renderOption?: (option: ListBoxOption<T>, selected: boolean) => ReactNode;
  onChange: (value: T | T[] | null) => void;
}

function matchesListBoxQuery(
  label: string,
  query: string,
  operator: ListBoxFilterOperator,
  caseSensitive: boolean,
): boolean {
  const a = caseSensitive ? label : label.toLowerCase();
  const b = caseSensitive ? query : query.toLowerCase();
  switch (operator) {
    case "startsWith":
      return a.startsWith(b);
    case "endsWith":
      return a.endsWith(b);
    case "equals":
      return a === b;
    default:
      return a.includes(b);
  }
}

export function ListBox<T = string>({
  options,
  value,
  multiple = false,
  searchable = false,
  searchPlaceholder = "Filter…",
  filterOperator = "contains",
  filterCaseSensitivity = "caseInsensitive",
  filterValue,
  onFilterChange,
  selectAll = false,
  selectAllLabel = "Select all",
  disabled = false,
  readOnly = false,
  size = "md",
  emptyText = "No options",
  emptyTemplate,
  loadData,
  isLoading = false,
  allowVirtualization = false,
  itemHeight = 34,
  maxHeight = 240,
  renderOption,
  onChange,
  className = "",
  style,
  ...rest
}: ListBoxProps<T>) {
  const [internalQuery, setInternalQuery] = useState("");
  const [scrollTop, setScrollTop] = useState(0);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const query = filterValue ?? internalQuery;

  useEffect(() => {
    setScrollTop(0);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [query]);

  const isFirstLoadRef = useRef(true);
  useEffect(() => {
    if (!loadData) return;
    if (isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
      return;
    }
    void loadData(query);
  }, [query, loadData]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q || loadData) return options;
    const caseSensitive = filterCaseSensitivity === "default";
    return options.filter((o) =>
      matchesListBoxQuery(o.label, q, filterOperator, caseSensitive),
    );
  }, [options, query, filterOperator, filterCaseSensitivity, loadData]);

  const isSelected = (opt: ListBoxOption<T>) => {
    if (multiple && Array.isArray(value)) return value.includes(opt.value);
    return value === opt.value;
  };

  const enabledFiltered = useMemo(
    () => filtered.filter((o) => !o.disabled),
    [filtered],
  );
  const selectedArr = useMemo(
    () => (multiple && Array.isArray(value) ? value : []),
    [multiple, value],
  );
  const allFilteredSelected =
    enabledFiltered.length > 0 &&
    enabledFiltered.every((o) => selectedArr.includes(o.value));
  const someFilteredSelected =
    !allFilteredSelected &&
    enabledFiltered.some((o) => selectedArr.includes(o.value));

  const toggleSelectAll = () => {
    if (disabled || readOnly || !multiple || enabledFiltered.length === 0) return;
    if (allFilteredSelected) {
      const removeSet = new Set(enabledFiltered.map((o) => o.value));
      onChange(selectedArr.filter((v) => !removeSet.has(v)));
    } else {
      const next = [...selectedArr];
      for (const opt of enabledFiltered) {
        if (!next.includes(opt.value)) next.push(opt.value);
      }
      onChange(next);
    }
  };

  const toggle = (opt: ListBoxOption<T>) => {
    if (disabled || readOnly || opt.disabled) return;
    if (multiple) {
      const arr = Array.isArray(value) ? value : [];
      const exists = arr.includes(opt.value);
      onChange(exists ? arr.filter((v) => v !== opt.value) : [...arr, opt.value]);
    } else {
      onChange(value === opt.value ? null : opt.value);
    }
  };

  const handleOptionKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (disabled) return;
    const len = filtered.length;
    const findNext = (step: 1 | -1) => {
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + step * offset + len) % len;
        if (!filtered[next].disabled) return next;
      }
      return -1;
    };
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findNext(1);
      if (next >= 0) optionRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findNext(-1);
      if (prev >= 0) optionRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = filtered.findIndex((o) => !o.disabled);
      if (first >= 0) optionRefs.current[first]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = len - 1; i >= 0; i -= 1) {
        if (!filtered[i].disabled) {
          optionRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  const useVirtual = allowVirtualization && filtered.length > 0;
  const overscan = 4;
  const maxScrollTop = useVirtual ? Math.max(0, filtered.length * itemHeight - maxHeight) : 0;
  const effectiveScrollTop = useVirtual ? Math.min(scrollTop, maxScrollTop) : 0;
  const startIdx = useVirtual ? Math.max(0, Math.floor(effectiveScrollTop / itemHeight) - overscan) : 0;
  const visibleCount = useVirtual
    ? Math.ceil(maxHeight / itemHeight) + overscan * 2
    : filtered.length;
  const endIdx = useVirtual ? Math.min(filtered.length, startIdx + visibleCount) : filtered.length;
  const topSpacer = useVirtual ? startIdx * itemHeight : 0;
  const bottomSpacer = useVirtual ? (filtered.length - endIdx) * itemHeight : 0;

  return (
    <div
      className={`ui-listbox ${size !== "md" ? `ui-listbox--${size}` : ""} ${
        disabled ? "ui-listbox--disabled" : ""
      } ${readOnly ? "ui-listbox--readonly" : ""} ${className}`.trim()}
      style={style}
      aria-disabled={disabled || undefined}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {searchable ? (
        <div className="ui-filter-bar">
          <div className="ui-search-field">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              disabled={disabled}
              onChange={(e) => {
                if (filterValue === undefined) setInternalQuery(e.target.value);
                onFilterChange?.(e.target.value);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="ui-search-field__input"
            />
          </div>
        </div>
      ) : null}

      {multiple && selectAll && enabledFiltered.length > 0 ? (
        <div className="ui-listbox__select-all">
          <button
            type="button"
            disabled={disabled || readOnly}
            onClick={toggleSelectAll}
            className="ui-option ui-listbox__select-all-btn"
            aria-pressed={allFilteredSelected}
          >
            <span
              aria-hidden="true"
              className={`ui-listbox__checkbox ${
                allFilteredSelected || someFilteredSelected ? "ui-listbox__checkbox--checked" : ""
              }`.trim()}
            >
              {allFilteredSelected ? (
                <Icon name="check" size={10} />
              ) : someFilteredSelected ? (
                <span className="ui-listbox__indeterminate" />
              ) : null}
            </span>
            <span className="ui-listbox__label">{selectAllLabel}</span>
          </button>
        </div>
      ) : null}

      <div
        ref={listRef}
        role="listbox"
        aria-multiselectable={multiple || undefined}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        className="ui-listbox__list"
        style={{ maxHeight }}
        onScroll={useVirtual ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
      >
        {isLoading ? (
          <div className="ui-listbox__loading" role="status" aria-label="Loading">
            <ProgressBarCircular indeterminate size={20} strokeWidth={3} showValue={false} />
          </div>
        ) : filtered.length === 0 ? (
          emptyTemplate ? (
            <div className="ui-listbox__empty">{emptyTemplate}</div>
          ) : (
            <div className="ui-listbox__empty">{emptyText}</div>
          )
        ) : (
          <>
            {topSpacer > 0 ? <div aria-hidden="true" style={{ height: topSpacer, flexShrink: 0 }} /> : null}
            {filtered.slice(startIdx, endIdx).map((opt, sliceIdx) => {
              const idx = startIdx + sliceIdx;
              const selected = isSelected(opt);
              const optDisabled = disabled || opt.disabled;
              return (
                <button
                  key={`${String(opt.value)}-${idx}`}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={optDisabled}
                  onClick={() => toggle(opt)}
                  onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                  className="ui-option"
                  style={useVirtual ? { minHeight: itemHeight } : undefined}
                >
                  {multiple ? (
                    <span
                      aria-hidden="true"
                      className={`ui-listbox__checkbox ${
                        selected ? "ui-listbox__checkbox--checked" : ""
                      }`.trim()}
                    >
                      {selected ? <Icon name="check" size={10} /> : null}
                    </span>
                  ) : null}
                  <span className="ui-listbox__label">
                    {renderOption ? renderOption(opt, selected) : opt.label}
                  </span>
                </button>
              );
            })}
            {bottomSpacer > 0 ? (
              <div aria-hidden="true" style={{ height: bottomSpacer, flexShrink: 0 }} />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
