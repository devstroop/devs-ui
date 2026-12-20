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

export interface AutoCompleteProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options?: T[];
  value: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  minLength?: number;
  maxResults?: number;
  getOptionLabel?: (option: T) => string;
  renderOption?: (option: T) => ReactNode;
  loadData?: (query: string) => Promise<T[]> | T[];
  onSelectOption?: (option: T) => void;
  onChange: (value: string) => void;
}

export function AutoComplete<T = string>({
  options = [],
  value,
  placeholder = "Type to search…",
  disabled = false,
  readOnly = false,
  minLength = 0,
  maxResults = 8,
  getOptionLabel,
  renderOption,
  loadData,
  onSelectOption,
  onChange,
  className = "",
  style,
  ...rest
}: AutoCompleteProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [remoteItems, setRemoteItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const labelOf = (opt: T): string =>
    getOptionLabel ? getOptionLabel(opt) : String(opt);

  const meetsMinLength = value.trim().length >= minLength;

  useEffect(() => {
    if (!loadData || !open || !meetsMinLength) {
      if (!meetsMinLength) setRemoteItems([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.resolve(loadData(value))
      .then((res) => {
        if (!cancelled) {
          setRemoteItems(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRemoteItems([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [loadData, value, open, meetsMinLength]);

  const matches = useMemo(() => {
    if (!meetsMinLength) return [];
    if (loadData) return remoteItems.slice(0, maxResults);
    const q = value.trim().toLowerCase();
    const list = q ? options.filter((o) => labelOf(o).toLowerCase().includes(q)) : options;
    return list.slice(0, maxResults);
  }, [options, remoteItems, loadData, value, maxResults, meetsMinLength, getOptionLabel]);

  useEffect(() => {
    setActiveIdx(-1);
  }, [value]);

  useEffect(() => {
    if (!open) setActiveIdx(-1);
  }, [open]);

  const isExpanded = open && !readOnly && !disabled && (matches.length > 0 || loading);

  useLayoutEffect(() => {
    if (!isExpanded) {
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
  }, [isExpanded, matches.length]);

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
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [open]);

  const activeOptionId =
    isExpanded && activeIdx >= 0 && activeIdx < matches.length
      ? `${listId}-opt-${activeIdx}`
      : undefined;

  const choose = (item: T) => {
    onChange(labelOf(item));
    onSelectOption?.(item);
    setOpen(false);
  };

  const panel = (
    <div
      ref={panelRef}
      id={listId}
      role="listbox"
      className="ui-dropdown-panel ui-dropdown-panel--portal ui-dropdown__list"
      style={
        pos
          ? { top: pos.top, left: pos.left, width: pos.width }
          : { top: -9999, left: -9999, visibility: "hidden" }
      }
    >
      {loading ? (
        <div className="ui-dropdown__empty">Loading…</div>
      ) : (
        matches.map((item, idx) => {
          const text = labelOf(item);
          return (
            <button
              key={`${text}-${idx}`}
              id={`${listId}-opt-${idx}`}
              type="button"
              role="option"
              aria-selected={idx === activeIdx || text === value}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => choose(item)}
              className="ui-option"
            >
              {renderOption ? renderOption(item) : text}
            </button>
          );
        })
      )}
    </div>
  );

  return (
    <div ref={rootRef} className={`ui-dropdown ${className}`.trim()} style={style} {...rest}>
      <input
        type="text"
        role="combobox"
        aria-expanded={isExpanded}
        aria-autocomplete="list"
        aria-controls={isExpanded ? listId : undefined}
        aria-activedescendant={activeOptionId}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        onFocus={() => {
          if (!readOnly && !disabled) setOpen(true);
        }}
        onChange={(e) => {
          if (readOnly) return;
          onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (readOnly || disabled) return;
          if (e.key === "Escape") {
            setOpen(false);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open) {
              setOpen(true);
              setActiveIdx(0);
            } else if (matches.length > 0) {
              setActiveIdx((prev) => (prev + 1) % matches.length);
            }
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (isExpanded && matches.length > 0) {
              setActiveIdx((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
            }
          } else if (e.key === "Enter" && isExpanded && activeIdx >= 0 && matches[activeIdx] !== undefined) {
            e.preventDefault();
            choose(matches[activeIdx]);
          }
        }}
        className="ui-input"
      />
      {isExpanded && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
