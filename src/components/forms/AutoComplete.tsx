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

export type StringFilterOperator = "contains" | "startsWith" | "endsWith";
export type FilterCaseSensitivity = "caseInsensitive" | "caseSensitive";
export type AutoCompleteSize = "xs" | "sm" | "md" | "lg";

export interface AutoCompleteHandle {
  open: () => void;
  close: () => void;
  focus: () => void;
}

export interface AutoCompleteProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options?: T[];
  value: string;
  selectedItem?: T | null;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  minLength?: number;
  maxResults?: number;
  maxLength?: number;
  inputType?: string;
  filterDelay?: number;
  filterOperator?: StringFilterOperator;
  filterCaseSensitivity?: FilterCaseSensitivity;
  openOnFocus?: boolean;
  multiline?: boolean;
  rows?: number;
  size?: AutoCompleteSize;
  clearable?: boolean;
  clearLabel?: string;
  isLoading?: boolean;
  emptyTemplate?: ReactNode;
  loadingTemplate?: ReactNode;
  headerTemplate?: ReactNode;
  footerTemplate?: ReactNode;
  popupStyle?: CSSProperties;
  getOptionLabel?: (option: T) => string;
  renderOption?: (option: T) => ReactNode;
  loadData?: (query: string) => Promise<T[]> | T[];
  onSelectOption?: (option: T) => void;
  onSelectedItemChange?: (item: T | null) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onChange: (value: string) => void;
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

function AutoCompleteInner<T = string>(
  {
    options = [],
    value,
    selectedItem,
    placeholder = "Type to search…",
    disabled = false,
    readOnly = false,
    visible = true,
    minLength = 0,
    maxResults = 8,
    maxLength,
    inputType = "text",
    filterDelay = 300,
    filterOperator = "contains",
    filterCaseSensitivity = "caseInsensitive",
    openOnFocus = true,
    multiline = false,
    rows = 3,
    size = "md",
    clearable = false,
    clearLabel = "Clear",
    isLoading = false,
    emptyTemplate,
    loadingTemplate,
    headerTemplate,
    footerTemplate,
    popupStyle,
    getOptionLabel,
    renderOption,
    loadData,
    onSelectOption,
    onSelectedItemChange,
    onOpen,
    onClose,
    onChange,
    className = "",
    style,
    ...rest
  }: AutoCompleteProps<T>,
  ref: ForwardedRef<AutoCompleteHandle>,
) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [remoteItems, setRemoteItems] = useState<T[]>([]);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasExpandedRef = useRef(false);
  const listId = useId();

  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        if (!disabled && !readOnly) setOpen(true);
      },
      close: () => setOpen(false),
      focus: () => inputRef.current?.focus(),
    }),
    [disabled, readOnly],
  );

  const labelOf = useCallback(
    (opt: T): string => (getOptionLabel ? getOptionLabel(opt) : String(opt)),
    [getOptionLabel],
  );

  const meetsMinLength = value.trim().length >= minLength;
  const loading = Boolean(isLoading || remoteLoading);

  useEffect(() => {
    if (!loadData || !open || !meetsMinLength) {
      if (!meetsMinLength) setRemoteItems([]);
      setRemoteLoading(false);
      return;
    }
    let cancelled = false;
    setRemoteLoading(true);
    const delay = Math.max(0, filterDelay);
    const run = () => {
      Promise.resolve(loadData(value))
        .then((res) => {
          if (!cancelled) {
            setRemoteItems(res);
            setRemoteLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setRemoteItems([]);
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
  }, [loadData, value, open, meetsMinLength, filterDelay]);

  const matches = useMemo(() => {
    if (!meetsMinLength) return [];
    if (loadData) return remoteItems.slice(0, maxResults);
    const q = value.trim();
    const list = q
      ? options.filter((o) => matchText(labelOf(o), q, filterOperator, filterCaseSensitivity))
      : options;
    return list.slice(0, maxResults);
  }, [
    options,
    remoteItems,
    loadData,
    value,
    maxResults,
    meetsMinLength,
    labelOf,
    filterOperator,
    filterCaseSensitivity,
  ]);

  useEffect(() => {
    setActiveIdx(-1);
  }, [value]);

  useEffect(() => {
    if (!open) setActiveIdx(-1);
  }, [open]);

  const showEmpty = !loading && matches.length === 0 && meetsMinLength && emptyTemplate !== undefined;
  const isExpanded =
    visible && open && !readOnly && !disabled && (matches.length > 0 || loading || showEmpty);

  useEffect(() => {
    if (isExpanded && !wasExpandedRef.current) {
      wasExpandedRef.current = true;
      onOpen?.();
    } else if (!isExpanded && wasExpandedRef.current) {
      wasExpandedRef.current = false;
      onClose?.();
    }
  }, [isExpanded, onOpen, onClose]);

  useEffect(() => {
    if (!isExpanded || activeIdx < 0) return;
    const el = panelRef.current?.querySelector(`#${CSS.escape(`${listId}-opt-${activeIdx}`)}`);
    if (el && "scrollIntoView" in el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ block: "nearest" });
    }
  }, [isExpanded, activeIdx, listId]);

  useLayoutEffect(() => {
    if (!isExpanded) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const panelHeight = panelRef.current?.offsetHeight || 220;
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
  }, [isExpanded, matches.length, loading]);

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

  if (!visible) return null;

  const activeOptionId =
    isExpanded && activeIdx >= 0 && activeIdx < matches.length
      ? `${listId}-opt-${activeIdx}`
      : undefined;

  const choose = (item: T) => {
    onChange(labelOf(item));
    onSelectOption?.(item);
    onSelectedItemChange?.(item);
    setOpen(false);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
      if (!open) {
        setOpen(true);
        setActiveIdx(Math.max(0, matches.length - 1));
      } else if (matches.length > 0) {
        setActiveIdx((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
      }
    } else if (e.key === "Home" && isExpanded && matches.length > 0 && (!multiline || activeIdx >= 0)) {
      e.preventDefault();
      setActiveIdx(0);
    } else if (e.key === "End" && isExpanded && matches.length > 0 && (!multiline || activeIdx >= 0)) {
      e.preventDefault();
      setActiveIdx(matches.length - 1);
    } else if (
      e.key === "Enter" &&
      isExpanded &&
      activeIdx >= 0 &&
      matches[activeIdx] !== undefined
    ) {
      e.preventDefault();
      choose(matches[activeIdx]);
    } else if (e.key === "Tab" && isExpanded) {
      if (activeIdx >= 0 && matches[activeIdx] !== undefined) {
        choose(matches[activeIdx]);
      } else {
        setOpen(false);
      }
    }
  };

  const sizeClass =
    size === "xs"
      ? "dx-input--xs"
      : size === "sm"
        ? "dx-input--sm"
        : size === "md"
          ? "dx-input--md"
          : "";
  const showClear = Boolean(clearable && value && !disabled && !readOnly);

  const panel = (
    <div
      ref={panelRef}
      id={listId}
      role="listbox"
      className="dx-dropdown-panel dx-dropdown-panel--portal"
      style={{
        ...(pos
          ? { top: pos.top, left: pos.left, width: pos.width }
          : { top: -9999, left: -9999, visibility: "hidden" }),
        ...popupStyle,
      }}
    >
      {headerTemplate ? <div className="dx-dropdown__header">{headerTemplate}</div> : null}
      <div className="dx-dropdown__list">
        {loading ? (
          <div className="dx-dropdown__empty">{loadingTemplate ?? "Loading…"}</div>
        ) : matches.length === 0 ? (
          <div className="dx-dropdown__empty">{emptyTemplate ?? "No matches"}</div>
        ) : (
          matches.map((item, idx) => {
            const text = labelOf(item);
            const isSelected =
              idx === activeIdx ||
              (activeIdx < 0 &&
                (selectedItem !== undefined ? Object.is(item, selectedItem) : text === value));
            return (
              <button
                key={`${text}-${idx}`}
                id={`${listId}-opt-${idx}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => choose(item)}
                className="dx-option"
              >
                {renderOption ? renderOption(item) : text}
              </button>
            );
          })
        )}
      </div>
      {footerTemplate ? <div className="dx-dropdown__footer">{footerTemplate}</div> : null}
    </div>
  );

  const sharedInputProps = {
    role: "combobox" as const,
    "aria-haspopup": "listbox" as const,
    "aria-expanded": isExpanded,
    "aria-autocomplete": "list" as const,
    "aria-controls": isExpanded ? listId : undefined,
    "aria-activedescendant": activeOptionId,
    autoComplete: "off",
    value,
    placeholder,
    disabled,
    readOnly,
    maxLength,
    onFocus: () => {
      if (openOnFocus && !readOnly && !disabled) setOpen(true);
    },
    onKeyDown: handleKeyDown,
  };

  return (
    <div ref={rootRef} className={`dx-dropdown ${className}`.trim()} style={style} {...rest}>
      <div className="dx-dropdown__control">
        {multiline ? (
          <textarea
            ref={inputRef as Ref<HTMLTextAreaElement>}
            {...sharedInputProps}
            rows={rows}
            onChange={(e) => {
              if (readOnly) return;
              onChange(e.target.value);
              onSelectedItemChange?.(null);
              setOpen(true);
            }}
            className={`dx-input dx-textarea ${sizeClass} ${showClear ? "dx-autocomplete__input--clearable" : ""}`.trim()}
          />
        ) : (
          <input
            ref={inputRef as Ref<HTMLInputElement>}
            type={inputType}
            {...sharedInputProps}
            onChange={(e) => {
              if (readOnly) return;
              onChange(e.target.value);
              onSelectedItemChange?.(null);
              setOpen(true);
            }}
            className={`dx-input ${sizeClass} ${showClear ? "dx-autocomplete__input--clearable" : ""}`.trim()}
          />
        )}
        {showClear ? (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={() => {
              onChange("");
              onSelectedItemChange?.(null);
              setOpen(false);
            }}
            className="dx-autocomplete__clear"
          >
            <Icon name="close" size={13} />
          </button>
        ) : null}
      </div>
      {isExpanded && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}

export const AutoComplete = forwardRef(AutoCompleteInner) as <T = string>(
  props: AutoCompleteProps<T> & { ref?: Ref<AutoCompleteHandle> },
) => ReactElement | null;

(AutoComplete as { displayName?: string }).displayName = "AutoComplete";
