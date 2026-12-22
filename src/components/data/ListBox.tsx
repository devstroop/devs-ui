import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Icon } from "../fundamentals/Icon.js";
import type { FilterCaseSensitivity, StringFilterOperator } from "../forms/AutoComplete.js";

export type ListBoxSize = "xs" | "sm" | "md" | "lg";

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
  searchText?: string;
  filterOperator?: StringFilterOperator;
  filterCaseSensitivity?: FilterCaseSensitivity;
  filterDelay?: number;
  loadData?: (query: string) => Promise<ListBoxOption<T>[]> | ListBoxOption<T>[];
  isLoading?: boolean;
  loadingTemplate?: ReactNode;
  emptyText?: string;
  emptyTemplate?: ReactNode;
  headerTemplate?: ReactNode;
  selectAll?: boolean;
  selectAllLabel?: string;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  visible?: boolean;
  size?: ListBoxSize;
  maxHeight?: number;
  virtualize?: boolean;
  itemHeight?: number;
  overscan?: number;
  isOptionEqual?: (a: T, b: T) => boolean;
  getOptionProps?: (
    option: ListBoxOption<T>,
    selected: boolean,
  ) => ButtonHTMLAttributes<HTMLButtonElement>;
  renderOption?: (option: ListBoxOption<T>, selected: boolean) => ReactNode;
  onSearchTextChange?: (query: string) => void;
  onChange: (value: T | T[] | null) => void;
}

function matchLabel(
  label: string,
  query: string,
  operator: StringFilterOperator,
  caseSensitivity: FilterCaseSensitivity,
): boolean {
  const a = caseSensitivity === "caseSensitive" ? label : label.toLowerCase();
  const b = caseSensitivity === "caseSensitive" ? query : query.toLowerCase();
  if (operator === "startsWith") return a.startsWith(b);
  if (operator === "endsWith") return a.endsWith(b);
  return a.includes(b);
}

function ListBoxInner<T = string>(
  {
    options,
    value,
    multiple = false,
    searchable = false,
    searchPlaceholder = "Filter…",
    searchText: controlledSearchText,
    filterOperator = "contains",
    filterCaseSensitivity = "caseInsensitive",
    filterDelay = 300,
    loadData,
    isLoading = false,
    loadingTemplate,
    emptyText = "No options",
    emptyTemplate,
    headerTemplate,
    selectAll = false,
    selectAllLabel = "Select all",
    clearable = false,
    disabled = false,
    readOnly = false,
    invalid = false,
    visible = true,
    size = "md",
    maxHeight = 240,
    virtualize = false,
    itemHeight = 34,
    overscan = 5,
    isOptionEqual,
    getOptionProps,
    renderOption,
    onSearchTextChange,
    onChange,
    className = "",
    style,
    ...rest
  }: ListBoxProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const [innerQuery, setInnerQuery] = useState("");
  const [remoteOptions, setRemoteOptions] = useState<ListBoxOption<T>[] | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const query = controlledSearchText !== undefined ? controlledSearchText : innerQuery;
  const setQuery = useCallback(
    (next: string) => {
      if (controlledSearchText === undefined) setInnerQuery(next);
      onSearchTextChange?.(next);
      setScrollTop(0);
    },
    [controlledSearchText, onSearchTextChange],
  );

  const equals = useCallback(
    (a: T, b: T) => (isOptionEqual ? isOptionEqual(a, b) : Object.is(a, b)),
    [isOptionEqual],
  );

  useEffect(() => {
    if (!loadData || !visible) return;
    let cancelled = false;
    setRemoteLoading(true);
    const delay = Math.max(0, filterDelay);
    const run = () => {
      Promise.resolve(loadData(query))
        .then((res) => {
          if (!cancelled) {
            setRemoteOptions(res);
            setRemoteLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setRemoteOptions([]);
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
  }, [loadData, query, filterDelay, visible]);

  const effectiveOptions = loadData && remoteOptions !== null ? remoteOptions : options;
  const loading = isLoading || remoteLoading;

  const filtered = useMemo(() => {
    if (loadData) return effectiveOptions;
    const q = query.trim();
    if (!q) return effectiveOptions;
    return effectiveOptions.filter((o) =>
      matchLabel(o.label, q, filterOperator, filterCaseSensitivity),
    );
  }, [effectiveOptions, loadData, query, filterOperator, filterCaseSensitivity]);

  useEffect(() => {
    optionRefs.current.length = filtered.length;
  }, [filtered]);

  const isSelected = useCallback(
    (opt: ListBoxOption<T>) => {
      if (multiple && Array.isArray(value)) {
        return value.some((v) => equals(v, opt.value));
      }
      return value !== null && !Array.isArray(value) && equals(value, opt.value);
    },
    [multiple, value, equals],
  );

  const enabledFiltered = useMemo(() => filtered.filter((o) => !o.disabled), [filtered]);
  const selectedArr = useMemo(
    () => (multiple && Array.isArray(value) ? value : []),
    [multiple, value],
  );
  const allFilteredSelected =
    enabledFiltered.length > 0 &&
    enabledFiltered.every((o) => selectedArr.some((v) => equals(v, o.value)));
  const someFilteredSelected =
    !allFilteredSelected &&
    enabledFiltered.some((o) => selectedArr.some((v) => equals(v, o.value)));

  const toggleSelectAll = () => {
    if (disabled || readOnly || !multiple || enabledFiltered.length === 0) return;
    if (allFilteredSelected) {
      onChange(selectedArr.filter((v) => !enabledFiltered.some((o) => equals(o.value, v))));
    } else {
      const next = [...selectedArr];
      for (const opt of enabledFiltered) {
        if (!next.some((v) => equals(v, opt.value))) next.push(opt.value);
      }
      onChange(next);
    }
  };

  const toggle = (opt: ListBoxOption<T>) => {
    if (disabled || readOnly || opt.disabled) return;
    if (multiple) {
      const exists = selectedArr.some((v) => equals(v, opt.value));
      onChange(
        exists ? selectedArr.filter((v) => !equals(v, opt.value)) : [...selectedArr, opt.value],
      );
    } else {
      const same = value !== null && !Array.isArray(value) && equals(value, opt.value);
      onChange(same ? null : opt.value);
    }
  };

  const clearSelection = () => {
    if (disabled || readOnly || !clearable) return;
    onChange(multiple ? [] : null);
  };

  const focusAndMaybeSelect = (idx: number) => {
    optionRefs.current[idx]?.focus();
    if (!multiple && !readOnly && filtered[idx] && !filtered[idx].disabled) {
      onChange(filtered[idx].value);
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
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = findNext(1);
      if (next >= 0) focusAndMaybeSelect(next);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = findNext(-1);
      if (prev >= 0) focusAndMaybeSelect(prev);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = filtered.findIndex((o) => !o.disabled);
      if (first >= 0) focusAndMaybeSelect(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = len - 1; i >= 0; i -= 1) {
        if (!filtered[i].disabled) {
          focusAndMaybeSelect(i);
          break;
        }
      }
    } else if (e.key === "Delete" && clearable) {
      e.preventDefault();
      clearSelection();
    } else if (multiple && selectAll && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      toggleSelectAll();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const lower = e.key.toLowerCase();
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + offset) % len;
        const opt = filtered[next];
        if (!opt.disabled && opt.label.toLowerCase().startsWith(lower)) {
          e.preventDefault();
          focusAndMaybeSelect(next);
          break;
        }
      }
    }
  };

  if (!visible) return null;

  const sizeClass =
    size === "xs"
      ? "dx-listbox--xs"
      : size === "sm"
        ? "dx-listbox--sm"
        : size === "lg"
          ? "dx-listbox--lg"
          : "";

  const renderOptionRow = (opt: ListBoxOption<T>, idx: number) => {
    const selected = isSelected(opt);
    const optDisabled = disabled || opt.disabled;
    const extraProps = getOptionProps?.(opt, selected);
    const {
      className: extraClass = "",
      onClick: extraClick,
      onKeyDown: extraKeyDown,
      ...restOptionProps
    } = extraProps ?? {};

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
        onClick={(e) => {
          extraClick?.(e);
          if (!e.defaultPrevented) toggle(opt);
        }}
        onKeyDown={(e) => {
          extraKeyDown?.(e);
          if (!e.defaultPrevented) handleOptionKeyDown(e, idx);
        }}
        className={`dx-option ${extraClass}`.trim()}
        {...restOptionProps}
      >
        {multiple ? (
          <span
            aria-hidden="true"
            className={`dx-listbox__checkbox ${
              selected ? "dx-listbox__checkbox--checked" : ""
            }`.trim()}
          >
            {selected ? <Icon name="check" size={10} /> : null}
          </span>
        ) : null}
        <span className="dx-listbox__label">
          {renderOption ? renderOption(opt, selected) : opt.label}
        </span>
      </button>
    );
  };

  const renderListContent = () => {
    if (loading) {
      return <div className="dx-listbox__empty">{loadingTemplate ?? "Loading…"}</div>;
    }
    if (filtered.length === 0) {
      return <div className="dx-listbox__empty">{emptyTemplate ?? emptyText}</div>;
    }
    if (virtualize) {
      const viewportHeight = listRef.current?.clientHeight || maxHeight;
      const startIdx = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
      const visibleCount = Math.ceil(viewportHeight / itemHeight) + overscan * 2;
      const endIdx = Math.min(filtered.length, startIdx + visibleCount);
      const topSpacer = startIdx * itemHeight;
      const bottomSpacer = Math.max(0, (filtered.length - endIdx) * itemHeight);
      return (
        <>
          {topSpacer > 0 ? <div style={{ height: topSpacer }} aria-hidden="true" /> : null}
          {filtered
            .slice(startIdx, endIdx)
            .map((opt, localIdx) => renderOptionRow(opt, startIdx + localIdx))}
          {bottomSpacer > 0 ? <div style={{ height: bottomSpacer }} aria-hidden="true" /> : null}
        </>
      );
    }
    return filtered.map((opt, idx) => renderOptionRow(opt, idx));
  };

  return (
    <div
      ref={ref}
      className={[
        "dx-listbox",
        sizeClass,
        invalid ? "dx-listbox--invalid" : "",
        disabled ? "dx-listbox--disabled" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      {headerTemplate ? <div className="dx-listbox__header">{headerTemplate}</div> : null}
      {searchable ? (
        <div className="dx-filter-bar">
          <div className="dx-search-field">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              disabled={disabled}
              readOnly={readOnly}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="dx-search-field__input"
            />
          </div>
        </div>
      ) : null}

      {multiple && selectAll && enabledFiltered.length > 0 && !loading ? (
        <div className="dx-listbox__select-all">
          <button
            type="button"
            disabled={disabled || readOnly}
            onClick={toggleSelectAll}
            className="dx-option dx-listbox__select-all-btn"
            aria-pressed={allFilteredSelected}
          >
            <span
              aria-hidden="true"
              className={`dx-listbox__checkbox ${
                allFilteredSelected || someFilteredSelected ? "dx-listbox__checkbox--checked" : ""
              }`.trim()}
            >
              {allFilteredSelected ? (
                <Icon name="check" size={10} />
              ) : someFilteredSelected ? (
                <span className="dx-listbox__indeterminate" />
              ) : null}
            </span>
            <span className="dx-listbox__label">{selectAllLabel}</span>
          </button>
        </div>
      ) : null}

      <div
        ref={listRef}
        role="listbox"
        aria-multiselectable={multiple || undefined}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        aria-invalid={invalid || undefined}
        className="dx-listbox__list"
        style={{ maxHeight }}
        onScroll={virtualize ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
      >
        {renderListContent()}
      </div>
    </div>
  );
}

export const ListBox = forwardRef(ListBoxInner) as <T = string>(
  props: ListBoxProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null;

(ListBox as { displayName?: string }).displayName = "ListBox";
