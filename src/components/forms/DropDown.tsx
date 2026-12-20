import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { ChevronDown, Close } from "../fundamentals/Icons.js";

export interface DropDownOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface DropDownProps<T = string> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: DropDownOption<T>[];
  value?: T | null;
  multiple?: boolean;
  values?: T[];
  placeholder?: string;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  renderOption?: (option: DropDownOption<T>, selected: boolean) => ReactNode;
  renderValue?: (selected: DropDownOption<T> | DropDownOption<T>[]) => ReactNode;
  onChange?: (value: T | null) => void;
  onValuesChange?: (values: T[]) => void;
}

export function DropDown<T = string>({
  options,
  value = null,
  multiple = false,
  values = [],
  placeholder = "Select…",
  searchable = false,
  clearable = false,
  disabled = false,
  readOnly = false,
  renderOption,
  renderValue,
  onChange,
  onValuesChange,
  className = "",
  style,
  id,
  ...rest
}: DropDownProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listId = useId();

  const selected = !multiple ? (options.find((o) => o.value === value) ?? null) : null;
  const selectedList = useMemo(
    () => (multiple ? options.filter((o) => values.includes(o.value)) : []),
    [multiple, options, values],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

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
      setPos({
        top: rect.bottom + 4,
        left: rect.left,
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

  const handleOptionKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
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

  const hasSelection = multiple ? selectedList.length > 0 : Boolean(selected);
  const showClear = Boolean(clearable && hasSelection && !disabled && !readOnly);

  const toggleMulti = (val: T) => {
    const exists = values.includes(val);
    const next = exists ? values.filter((v) => v !== val) : [...values, val];
    onValuesChange?.(next);
  };

  const panel = (
    <div
      ref={panelRef}
      id={listId}
      role="listbox"
      aria-multiselectable={multiple || undefined}
      className="ui-dropdown-panel ui-dropdown-panel--portal"
      style={
        pos
          ? { top: pos.top, left: pos.left, width: pos.width }
          : { top: -9999, left: -9999, visibility: "hidden" }
      }
    >
      {searchable ? (
        <div className="ui-filter-bar">
          <div className="ui-search-field">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter…"
              aria-label="Filter options"
              className="ui-search-field__input"
            />
          </div>
        </div>
      ) : null}
      <div className="ui-dropdown__list">
        {filtered.map((opt, idx) => {
          const isSelected = multiple ? values.includes(opt.value) : opt.value === value;
          return (
            <button
              key={`${String(opt.value)}-${idx}`}
              ref={(el) => {
                optionRefs.current[idx] = el;
              }}
              type="button"
              role="option"
              aria-selected={isSelected}
              disabled={opt.disabled}
              onKeyDown={(e) => handleOptionKeyDown(e, idx)}
              onClick={() => {
                if (multiple) {
                  toggleMulti(opt.value);
                } else {
                  onChange?.(opt.value);
                  setOpen(false);
                  setQuery("");
                  triggerRef.current?.focus();
                }
              }}
              className={`ui-option ${isSelected ? "ui-option--selected" : ""}`.trim()}
            >
              {renderOption ? renderOption(opt, isSelected) : opt.label}
            </button>
          );
        })}
        {filtered.length === 0 ? (
          <div className="ui-dropdown__empty">No matches</div>
        ) : null}
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={`ui-dropdown ${className}`.trim()} style={style} {...rest}>
      <div className="ui-dropdown__control">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={disabled}
          aria-readonly={readOnly || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => {
            if (!disabled && !readOnly) setOpen((v) => !v);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && !disabled && !readOnly) {
              e.preventDefault();
              if (!open) {
                setOpen(true);
              } else {
                const first = filtered.findIndex((o) => !o.disabled);
                if (first >= 0) optionRefs.current[first]?.focus();
              }
            }
          }}
          className={`ui-input ui-dropdown__trigger ${showClear ? "ui-dropdown__trigger--clearable" : ""}`.trim()}
        >
          <span
            className={`ui-dropdown__value ${hasSelection ? "" : "ui-dropdown__value--placeholder"}`.trim()}
          >
            {multiple
              ? selectedList.length > 0
                ? renderValue
                  ? renderValue(selectedList)
                  : `${selectedList.length} selected`
                : placeholder
              : selected
                ? renderValue
                  ? renderValue(selected)
                  : selected.label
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
              if (multiple) onValuesChange?.([]);
              else onChange?.(null);
            }}
            className="ui-dropdown__clear"
          >
            <Close size={13} />
          </button>
        ) : null}
      </div>

      {multiple && selectedList.length > 0 ? (
        <div className="ui-dropdown__chips">
          {selectedList.map((opt) => (
            <span key={String(opt.value)} className="ui-chip ui-chip--sm">
              <span>{opt.label}</span>
              {!disabled && !readOnly ? (
                <button
                  type="button"
                  aria-label={`Remove ${opt.label}`}
                  className="ui-chip__remove"
                  onClick={() => toggleMulti(opt.value)}
                >
                  <Close size={11} />
                </button>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}

      {open && !disabled && !readOnly && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
