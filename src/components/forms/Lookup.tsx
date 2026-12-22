import {
  forwardRef,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Icon } from "../fundamentals/Icon.js";
import { Dialog } from "../layout/Dialog.js";
import { Button } from "./Button.js";

export interface LookupProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: T[];
  value: T | null;
  getItemKey: (item: T) => string;
  getItemLabel: (item: T) => string;
  renderItem?: (item: T, selected: boolean) => ReactNode;
  searchFilter?: (item: T, query: string) => boolean;
  title?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  onChange: (item: T | null) => void;
}

function LookupInner<T>(
  {
    items,
    value,
    getItemKey,
    getItemLabel,
    renderItem,
    searchFilter,
    title = "Select record",
    placeholder = "Choose…",
    searchPlaceholder = "Search…",
    emptyLabel = "No matching records",
    clearable = true,
    disabled = false,
    readOnly = false,
    visible = true,
    onChange,
    className = "",
    style,
    ...rest
  }: LookupProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<T | null>(value);

  useEffect(() => {
    if (!open) setPending(value);
  }, [value, open]);

  const selectedKey = value ? getItemKey(value) : null;
  const pendingKey = pending ? getItemKey(pending) : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      searchFilter
        ? searchFilter(item, q)
        : getItemLabel(item).toLowerCase().includes(q),
    );
  }, [items, query, searchFilter, getItemLabel]);

  if (!visible) return null;

  const openModal = () => {
    if (disabled || readOnly) return;
    setPending(value);
    setQuery("");
    setOpen(true);
  };

  const confirmPending = () => {
    if (!pending && selectedKey === null) return;
    onChange(pending);
    setOpen(false);
  };

  return (
    <div ref={ref} className={`dx-lookup ${className}`.trim()} style={style} {...rest}>
      <input
        type="text"
        readOnly
        disabled={disabled}
        value={value ? getItemLabel(value) : ""}
        placeholder={placeholder}
        onClick={openModal}
        className="dx-input dx-lookup__input"
      />
      {clearable && value && !disabled && !readOnly ? (
        <button
          type="button"
          className="dx-lookup__clear"
          aria-label="Clear selection"
          onClick={() => onChange(null)}
        >
          <Icon name="close" size={13} />
        </button>
      ) : null}
      <Button
        size="sm"
        disabled={disabled || readOnly}
        onClick={openModal}
        aria-label={title}
        className="dx-lookup__trigger"
      >
        <Icon name="search" size={14} />
      </Button>

      <Dialog
        open={open}
        title={title}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              variant="filled"
              severity="primary"
              disabled={!pending && selectedKey === null}
              onClick={confirmPending}
            >
              Select
            </Button>
          </>
        }
      >
        <div className="dx-lookup__dialog-body">
          <div className="dx-search-field">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && pending) {
                  e.preventDefault();
                  confirmPending();
                }
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="dx-search-field__input"
            />
          </div>
          <div className="dx-lookup__list" role="listbox" aria-label={title}>
            {filtered.length === 0 ? (
              <div className="dx-lookup__empty">{emptyLabel}</div>
            ) : (
              filtered.map((item) => {
                const key = getItemKey(item);
                const isSelected = key === pendingKey;
                return (
                  <button
                    key={key}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setPending(item)}
                    onDoubleClick={() => {
                      onChange(item);
                      setOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        onChange(item);
                        setOpen(false);
                      }
                    }}
                    className={`dx-option ${isSelected ? "dx-lookup__option--selected" : ""}`.trim()}
                  >
                    {renderItem ? renderItem(item, isSelected) : getItemLabel(item)}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export const Lookup = forwardRef(LookupInner) as <T>(
  props: LookupProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactNode;

(Lookup as { displayName?: string }).displayName = "Lookup";
