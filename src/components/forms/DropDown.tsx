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
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import type { FilterCaseSensitivity, StringFilterOperator } from "./AutoComplete.js";

export type DropDownSize = "xs" | "sm" | "md" | "lg";

export interface DropDownOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  group?: string;
}

export interface DropDownHandle {
  open: () => void;
  close: () => void;
  toggle: () => void;
  focus: () => void;
}

export interface DropDownProps<T = string> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: DropDownOption<T>[];
  value?: T | null;
  multiple?: boolean;
  values?: T[];
  placeholder?: string;
  searchable?: boolean;
  searchText?: string;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  size?: DropDownSize;
  openOnFocus?: boolean;
  clearSearchAfterSelection?: boolean;
  filterPlaceholder?: string;
  filterOperator?: StringFilterOperator;
  filterCaseSensitivity?: FilterCaseSensitivity;
  filterDelay?: number;
  loadData?: (query: string) => Promise<DropDownOption<T>[]> | DropDownOption<T>[];
  isLoading?: boolean;
  allowSelectAll?: boolean;
  selectAllText?: string;
  chips?: boolean;
  maxSelectedLabels?: number;
  selectedItemsText?: string;
  separator?: string;
  editable?: boolean;
  headerTemplate?: ReactNode;
  footerTemplate?: ReactNode;
  emptyTemplate?: ReactNode;
  loadingTemplate?: ReactNode;
  showValueTemplateOnEmpty?: boolean;
  popupStyle?: CSSProperties;
  virtualize?: boolean;
  itemHeight?: number;
  overscan?: number;
  isOptionEqual?: (a: T, b: T) => boolean;
  getOptionProps?: (
    option: DropDownOption<T>,
    selected: boolean,
  ) => ButtonHTMLAttributes<HTMLButtonElement>;
  renderOption?: (option: DropDownOption<T>, selected: boolean) => ReactNode;
  renderValue?: (selected: DropDownOption<T> | DropDownOption<T>[] | null) => ReactNode;
  renderGroupHeader?: (group: string) => ReactNode;
  onChange?: (value: T | null) => void;
  onValuesChange?: (values: T[]) => void;
  onSearchTextChange?: (query: string) => void;
  onOpen?: () => void;
  onClose?: () => void;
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

function clusterByGroup<T>(items: DropDownOption<T>[]): DropDownOption<T>[] {
  if (!items.some((o) => o.group !== undefined)) return items;
  const ungrouped: DropDownOption<T>[] = [];
  const groupOrder: string[] = [];
  const groups = new Map<string, DropDownOption<T>[]>();
  for (const item of items) {
    if (item.group === undefined) {
      ungrouped.push(item);
    } else {
      let bucket = groups.get(item.group);
      if (!bucket) {
        bucket = [];
        groups.set(item.group, bucket);
        groupOrder.push(item.group);
      }
      bucket.push(item);
    }
  }
  const out = [...ungrouped];
  for (const g of groupOrder) {
    out.push(...groups.get(g)!);
  }
  return out;
}

function DropDownInner<T = string>(
  {
    options,
    value = null,
    multiple = false,
    values = [],
    placeholder = "Select…",
    searchable = false,
    searchText: controlledSearchText,
    clearable = false,
    disabled = false,
    readOnly = false,
    visible = true,
    size = "md",
    openOnFocus = false,
    clearSearchAfterSelection = true,
    filterPlaceholder = "Filter…",
    filterOperator = "contains",
    filterCaseSensitivity = "caseInsensitive",
    filterDelay = 300,
    loadData,
    isLoading = false,
    allowSelectAll = false,
    selectAllText = "Select all",
    chips = true,
    maxSelectedLabels = 4,
    selectedItemsText,
    separator = ", ",
    editable = false,
    headerTemplate,
    footerTemplate,
    emptyTemplate,
    loadingTemplate,
    showValueTemplateOnEmpty = false,
    popupStyle,
    virtualize = false,
    itemHeight = 34,
    overscan = 5,
    isOptionEqual,
    getOptionProps,
    renderOption,
    renderValue,
    renderGroupHeader,
    onChange,
    onValuesChange,
    onSearchTextChange,
    onOpen,
    onClose,
    className = "",
    style,
    id,
    ...rest
  }: DropDownProps<T>,
  ref: Ref<DropDownHandle>,
) {
  const [open, setOpen] = useState(false);
  const [innerQuery, setInnerQuery] = useState("");
  const [remoteOptions, setRemoteOptions] = useState<DropDownOption<T>[] | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const editableRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const wasOpenRef = useRef(false);
  const listId = useId();

  const query = controlledSearchText !== undefined ? controlledSearchText : innerQuery;
  const setQuery = useCallback(
    (next: string) => {
      if (controlledSearchText === undefined) setInnerQuery(next);
      onSearchTextChange?.(next);
    },
    [controlledSearchText, onSearchTextChange],
  );

  const equals = useCallback(
    (a: T, b: T) => (isOptionEqual ? isOptionEqual(a, b) : Object.is(a, b)),
    [isOptionEqual],
  );

  const focusTrigger = useCallback(() => {
    (editable ? editableRef.current : triggerRef.current)?.focus();
  }, [editable]);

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
      focus: focusTrigger,
    }),
    [disabled, readOnly, focusTrigger],
  );

  const effectiveOptions = loadData && remoteOptions !== null ? remoteOptions : options;
  const loading = isLoading || remoteLoading;

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      onOpen?.();
    } else if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      setScrollTop(0);
      onClose?.();
    }
  }, [open, onOpen, onClose]);

  useEffect(() => {
    if (open && searchable && !editable) {
      const idFrame = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(idFrame);
    }
  }, [open, searchable, editable]);

  useEffect(() => {
    if (!loadData || !open) return;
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
  }, [loadData, query, open, filterDelay]);

  const selected = !multiple
    ? (effectiveOptions.find((o) => value !== null && equals(o.value, value)) ??
      options.find((o) => value !== null && equals(o.value, value)) ??
      null)
    : null;

  const selectedList = useMemo(() => {
    if (!multiple) return [];
    const pool: DropDownOption<T>[] = [...options];
    for (const opt of effectiveOptions) {
      if (!pool.some((p) => equals(p.value, opt.value))) pool.push(opt);
    }
    return pool.filter((o) => values.some((v) => equals(v, o.value)));
  }, [multiple, effectiveOptions, options, values, equals]);

  const filtered = useMemo(() => {
    const base = loadData
      ? effectiveOptions
      : (() => {
          const q = query.trim();
          if (!q) return effectiveOptions;
          return effectiveOptions.filter((o) =>
            matchLabel(o.label, q, filterOperator, filterCaseSensitivity),
          );
        })();
    return clusterByGroup(base);
  }, [effectiveOptions, loadData, query, filterOperator, filterCaseSensitivity]);

  const hasGroups = useMemo(() => filtered.some((o) => o.group !== undefined), [filtered]);

  useEffect(() => {
    optionRefs.current.length = filtered.length;
  }, [filtered]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const panelHeight = panelRef.current?.offsetHeight || 240;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const flipAbove = spaceBelow < panelHeight + 8 && spaceAbove > spaceBelow;
      const top = flipAbove ? Math.max(8, rect.top - panelHeight - 4) : rect.bottom + 4;
      const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
      const left = Math.max(8, Math.min(rect.left, maxLeft));
      setPos({
        top,
        left,
        width: rect.width,
      });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, filtered.length, loading, selectedList.length]);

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
        focusTrigger();
      } else if (e.key === "Tab") {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, focusTrigger]);

  const hasSelection = multiple
    ? selectedList.length > 0
    : Boolean(selected || (editable && value !== null && String(value).length > 0));
  const showClear = Boolean(clearable && hasSelection && !disabled && !readOnly);

  const toggleMulti = (val: T) => {
    const exists = values.some((v) => equals(v, val));
    const next = exists ? values.filter((v) => !equals(v, val)) : [...values, val];
    onValuesChange?.(next);
  };

  const enabledFiltered = useMemo(() => filtered.filter((o) => !o.disabled), [filtered]);
  const allSelected =
    multiple &&
    enabledFiltered.length > 0 &&
    enabledFiltered.every((o) => values.some((v) => equals(v, o.value)));

  const toggleSelectAll = () => {
    if (!multiple || disabled || readOnly) return;
    if (allSelected) {
      onValuesChange?.(
        values.filter((v) => !enabledFiltered.some((o) => equals(o.value, v))),
      );
    } else {
      const next = [...values];
      for (const opt of enabledFiltered) {
        if (!next.some((v) => equals(v, opt.value))) next.push(opt.value);
      }
      onValuesChange?.(next);
    }
  };

  const clearSelection = () => {
    if (disabled || readOnly) return;
    if (multiple) onValuesChange?.([]);
    else onChange?.(null);
  };

  const findByTypeAhead = (char: string, startIdx: number): number => {
    const lower = char.toLowerCase();
    const len = filtered.length;
    for (let offset = 1; offset <= len; offset += 1) {
      const idx = (startIdx + offset) % len;
      const opt = filtered[idx];
      if (!opt.disabled && opt.label.toLowerCase().startsWith(lower)) {
        return idx;
      }
    }
    return -1;
  };

  const handleOptionKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const len = filtered.length;
    const findNext = (step: 1 | -1) => {
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + step * offset + len) % len;
        if (!filtered[next].disabled) return next;
      }
      return -1;
    };
    if (e.altKey && e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(false);
      focusTrigger();
    } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = findNext(1);
      if (next >= 0) optionRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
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
    } else if (multiple && allowSelectAll && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      toggleSelectAll();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const matchIdx = findByTypeAhead(e.key, idx);
      if (matchIdx >= 0) {
        e.preventDefault();
        optionRefs.current[matchIdx]?.focus();
      }
    }
  };

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled || readOnly || e.target !== e.currentTarget) return;
    if (e.altKey && e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (e.altKey && e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((v) => !v);
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && clearable && hasSelection) {
      e.preventDefault();
      clearSelection();
      return;
    }
    if (multiple && allowSelectAll && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      toggleSelectAll();
      return;
    }
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowLeft"
    ) {
      e.preventDefault();
      const forward = e.key === "ArrowDown" || e.key === "ArrowRight";
      if (open) {
        const idx = forward
          ? filtered.findIndex((o) => !o.disabled)
          : (() => {
              for (let i = filtered.length - 1; i >= 0; i -= 1) {
                if (!filtered[i].disabled) return i;
              }
              return -1;
            })();
        if (idx >= 0) optionRefs.current[idx]?.focus();
      } else if (!multiple && enabledFiltered.length > 0) {
        const currentIdx = selected
          ? enabledFiltered.findIndex((o) => equals(o.value, selected.value))
          : -1;
        const nextIdx =
          currentIdx < 0
            ? forward
              ? 0
              : enabledFiltered.length - 1
            : (currentIdx + (forward ? 1 : -1) + enabledFiltered.length) %
              enabledFiltered.length;
        onChange?.(enabledFiltered[nextIdx].value);
      } else {
        setOpen(true);
      }
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const currentIdx = selected
        ? filtered.findIndex((o) => equals(o.value, selected.value))
        : -1;
      const matchIdx = findByTypeAhead(e.key, currentIdx);
      if (matchIdx >= 0) {
        e.preventDefault();
        if (!multiple) {
          onChange?.(filtered[matchIdx].value);
        } else {
          setOpen(true);
          requestAnimationFrame(() => optionRefs.current[matchIdx]?.focus());
        }
      }
    }
  };

  if (!visible) return null;

  const showInlineChips =
    multiple && chips && selectedList.length > 0 && selectedList.length <= maxSelectedLabels;

  const formatMultiSummary = (): ReactNode => {
    if (selectedList.length === 0) {
      return showValueTemplateOnEmpty && renderValue ? renderValue([]) : placeholder;
    }
    if (renderValue) return renderValue(selectedList);
    if (selectedList.length <= maxSelectedLabels) {
      return selectedList.map((o) => o.label).join(separator);
    }
    if (selectedItemsText) {
      return selectedItemsText.replace("{0}", String(selectedList.length));
    }
    return `${selectedList.length} items selected`;
  };

  const formatSingleSummary = (): ReactNode => {
    if (selected) {
      return renderValue ? renderValue(selected) : selected.label;
    }
    if (showValueTemplateOnEmpty && renderValue) {
      return renderValue(null);
    }
    return placeholder;
  };

  const triggerAriaLabel = (() => {
    if (rest["aria-label"]) return rest["aria-label"];
    if (!multiple) return selected ? selected.label : placeholder;
    if (selectedList.length === 0) return placeholder;
    if (selectedList.length <= maxSelectedLabels) {
      return selectedList.map((o) => o.label).join(separator);
    }
    return selectedItemsText
      ? selectedItemsText.replace("{0}", String(selectedList.length))
      : `${selectedList.length} items selected`;
  })();

  const sizeClass =
    size === "xs"
      ? "dx-input--xs"
      : size === "sm"
        ? "dx-input--sm"
        : size === "md"
          ? "dx-input--md"
          : "";

  const renderOptionRow = (opt: DropDownOption<T>, idx: number, showGroupHeader: boolean) => {
    const isSelected = multiple
      ? values.some((v) => equals(v, opt.value))
      : value !== null && equals(opt.value, value);
    const extraProps = getOptionProps?.(opt, isSelected);
    const {
      className: extraClass = "",
      onClick: extraClick,
      onKeyDown: extraKeyDown,
      ...restOptionProps
    } = extraProps ?? {};

    return (
      <div key={`${String(opt.value)}-${idx}`}>
        {showGroupHeader ? (
          <div className="dx-dropdown__group-header" role="presentation">
            {renderGroupHeader ? renderGroupHeader(opt.group!) : opt.group}
          </div>
        ) : null}
        <button
          ref={(el) => {
            optionRefs.current[idx] = el;
          }}
          type="button"
          role="option"
          aria-selected={isSelected}
          disabled={opt.disabled}
          onKeyDown={(e) => {
            extraKeyDown?.(e);
            if (!e.defaultPrevented) handleOptionKeyDown(e, idx);
          }}
          onClick={(e) => {
            extraClick?.(e);
            if (e.defaultPrevented) return;
            if (multiple) {
              toggleMulti(opt.value);
              if (clearSearchAfterSelection && query) setQuery("");
            } else {
              onChange?.(opt.value);
              setOpen(false);
              if (clearSearchAfterSelection) setQuery("");
              focusTrigger();
            }
          }}
          className={`dx-option ${isSelected ? "dx-option--selected" : ""} ${extraClass}`.trim()}
          {...restOptionProps}
        >
          {multiple ? (
            <span
              aria-hidden="true"
              className={`dx-dropdown__checkbox ${isSelected ? "dx-dropdown__checkbox--checked" : ""}`.trim()}
            >
              {isSelected ? <Icon name="check" size={12} /> : null}
            </span>
          ) : null}
          <span className="dx-dropdown__option-content">
            {renderOption ? renderOption(opt, isSelected) : opt.label}
          </span>
        </button>
      </div>
    );
  };

  const renderOptionsList = () => {
    if (loading) {
      return <div className="dx-dropdown__empty">{loadingTemplate ?? "Loading…"}</div>;
    }
    if (filtered.length === 0) {
      return <div className="dx-dropdown__empty">{emptyTemplate ?? "No matches"}</div>;
    }

    if (virtualize && !hasGroups && filtered.length > 0) {
      const viewportHeight = listRef.current?.clientHeight || 220;
      const startIdx = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
      const visibleCount = Math.ceil(viewportHeight / itemHeight) + overscan * 2;
      const endIdx = Math.min(filtered.length, startIdx + visibleCount);
      const topSpacer = startIdx * itemHeight;
      const bottomSpacer = Math.max(0, (filtered.length - endIdx) * itemHeight);
      return (
        <>
          {topSpacer > 0 ? <div style={{ height: topSpacer }} aria-hidden="true" /> : null}
          {filtered.slice(startIdx, endIdx).map((opt, localIdx) =>
            renderOptionRow(opt, startIdx + localIdx, false),
          )}
          {bottomSpacer > 0 ? <div style={{ height: bottomSpacer }} aria-hidden="true" /> : null}
        </>
      );
    }

    let lastGroup: string | undefined = undefined;
    return filtered.map((opt, idx) => {
      const showGroupHeader = hasGroups && opt.group !== lastGroup && opt.group !== undefined;
      if (opt.group !== undefined) lastGroup = opt.group;
      return renderOptionRow(opt, idx, showGroupHeader);
    });
  };

  const panel = (
    <div
      ref={panelRef}
      id={listId}
      role="listbox"
      aria-multiselectable={multiple || undefined}
      className="dx-dropdown-panel dx-dropdown-panel--portal"
      style={{
        ...(pos
          ? { top: pos.top, left: pos.left, width: pos.width }
          : { top: -9999, left: -9999, visibility: "hidden" }),
        ...popupStyle,
      }}
    >
      {headerTemplate ? <div className="dx-dropdown__header">{headerTemplate}</div> : null}
      {searchable || (multiple && allowSelectAll) ? (
        <div className="dx-filter-bar dx-dropdown__filter-row">
          {multiple && allowSelectAll ? (
            <label className="dx-dropdown__select-all" title={selectAllText}>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                aria-label={selectAllText}
              />
              {!searchable ? <span>{selectAllText}</span> : null}
            </label>
          ) : null}
          {searchable ? (
            <div className="dx-search-field dx-dropdown__search">
              <Icon name="search" size={15} />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setScrollTop(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    const first = filtered.findIndex((o) => !o.disabled);
                    if (first >= 0) optionRefs.current[first]?.focus();
                  }
                }}
                placeholder={filterPlaceholder}
                aria-label="Filter options"
                className="dx-search-field__input"
              />
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        ref={listRef}
        className="dx-dropdown__list"
        onScroll={virtualize ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
      >
        {renderOptionsList()}
      </div>
      {footerTemplate ? <div className="dx-dropdown__footer">{footerTemplate}</div> : null}
    </div>
  );

  return (
    <div ref={rootRef} className={`dx-dropdown ${className}`.trim()} style={style} {...rest}>
      <div className="dx-dropdown__control">
        {editable && !multiple ? (
          <div
            className={`dx-input ${sizeClass} dx-dropdown__editable ${showClear ? "dx-dropdown__trigger--clearable" : ""}`.trim()}
          >
            <input
              ref={editableRef}
              id={id}
              type="text"
              role="combobox"
              disabled={disabled}
              readOnly={readOnly}
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              placeholder={placeholder}
              aria-label={rest["aria-label"] ?? placeholder}
              value={selected ? selected.label : value !== null ? String(value) : ""}
              onFocus={() => {
                if (openOnFocus && !disabled && !readOnly) setOpen(true);
              }}
              onChange={(e) => {
                if (readOnly || disabled) return;
                onChange?.(e.target.value as unknown as T);
                setQuery(e.target.value);
                setOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && open) {
                  e.preventDefault();
                  setOpen(false);
                } else if (e.key === "ArrowDown" && !disabled && !readOnly) {
                  e.preventDefault();
                  if (!open) setOpen(true);
                  else {
                    const first = filtered.findIndex((o) => !o.disabled);
                    if (first >= 0) optionRefs.current[first]?.focus();
                  }
                }
              }}
              className="dx-dropdown__editable-input"
            />
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label="Toggle options"
              onClick={() => {
                if (!disabled && !readOnly) setOpen((v) => !v);
              }}
              className="dx-dropdown__caret"
            >
              <Icon name="keyboard_arrow_down" size={14} />
            </button>
          </div>
        ) : (
          <div
            ref={triggerRef}
            id={id}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            aria-label={triggerAriaLabel}
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            onFocus={(e) => {
              if (e.target === e.currentTarget && openOnFocus && !disabled && !readOnly) setOpen(true);
            }}
            onClick={() => {
              if (!disabled && !readOnly) setOpen((v) => !v);
            }}
            onKeyDown={handleTriggerKeyDown}
            className={[
              "dx-input",
              sizeClass,
              "dx-dropdown__trigger",
              showInlineChips ? "dx-dropdown__trigger--chips" : "",
              showClear ? "dx-dropdown__trigger--clearable" : "",
              disabled ? "dx-dropdown__trigger--disabled" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {showInlineChips ? (
              <div className="dx-dropdown__chips-inline">
                {selectedList.map((opt) => (
                  <span key={String(opt.value)} className="dx-chip dx-chip--xs">
                    <span>{renderValue ? renderValue(opt) : opt.label}</span>
                    {!disabled && !readOnly ? (
                      <button
                        type="button"
                        aria-label={`Remove ${opt.label}`}
                        className="dx-chip__remove"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleMulti(opt.value);
                        }}
                      >
                        <Icon name="close" size={11} />
                      </button>
                    ) : null}
                  </span>
                ))}
              </div>
            ) : (
              <span
                className={`dx-dropdown__value ${hasSelection || showValueTemplateOnEmpty ? "" : "dx-dropdown__value--placeholder"}`.trim()}
              >
                {multiple ? formatMultiSummary() : formatSingleSummary()}
              </span>
            )}
            <span className="dx-dropdown__actions">
              <Icon name="keyboard_arrow_down" size={14} />
            </span>
          </div>
        )}
        {showClear ? (
          <button
            type="button"
            aria-label="Clear selection"
            onClick={(e) => {
              e.stopPropagation();
              clearSelection();
            }}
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

export const DropDown = forwardRef(DropDownInner) as <T = string>(
  props: DropDownProps<T> & { ref?: Ref<DropDownHandle> },
) => ReactElement | null;

(DropDown as { displayName?: string }).displayName = "DropDown";
