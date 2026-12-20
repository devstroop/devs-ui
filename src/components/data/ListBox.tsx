import { useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";
import { Check } from "../fundamentals/Icons.js";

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
  selectAll?: boolean;
  selectAllLabel?: string;
  disabled?: boolean;
  maxHeight?: number;
  renderOption?: (option: ListBoxOption<T>, selected: boolean) => ReactNode;
  onChange: (value: T | T[] | null) => void;
}

export function ListBox<T = string>({
  options,
  value,
  multiple = false,
  searchable = false,
  searchPlaceholder = "Filter…",
  selectAll = false,
  selectAllLabel = "Select all",
  disabled = false,
  maxHeight = 240,
  renderOption,
  onChange,
  className = "",
  style,
  ...rest
}: ListBoxProps<T>) {
  const [query, setQuery] = useState("");
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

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
    if (disabled || !multiple || enabledFiltered.length === 0) return;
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
    if (disabled || opt.disabled) return;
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

  return (
    <div
      className={`ui-listbox ${disabled ? "ui-listbox--disabled" : ""} ${className}`.trim()}
      style={style}
      aria-disabled={disabled || undefined}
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
              onChange={(e) => setQuery(e.target.value)}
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
            disabled={disabled}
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
                <Check size={10} />
              ) : someFilteredSelected ? (
                <span className="ui-listbox__indeterminate" />
              ) : null}
            </span>
            <span className="ui-listbox__label">{selectAllLabel}</span>
          </button>
        </div>
      ) : null}

      <div
        role="listbox"
        aria-multiselectable={multiple || undefined}
        aria-disabled={disabled || undefined}
        className="ui-listbox__list"
        style={{ maxHeight }}
      >
        {filtered.map((opt, idx) => {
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
            >
              {multiple ? (
                <span
                  aria-hidden="true"
                  className={`ui-listbox__checkbox ${
                    selected ? "ui-listbox__checkbox--checked" : ""
                  }`.trim()}
                >
                  {selected ? <Check size={10} /> : null}
                </span>
              ) : null}
              <span className="ui-listbox__label">
                {renderOption ? renderOption(opt, selected) : opt.label}
              </span>
            </button>
          );
        })}
        {filtered.length === 0 ? <div className="ui-listbox__empty">No options</div> : null}
      </div>
    </div>
  );
}
