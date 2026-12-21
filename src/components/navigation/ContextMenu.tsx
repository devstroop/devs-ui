import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface ContextMenuItem {
  key: string;
  label?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  image?: string;
  imageAlt?: string;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
  onClick?: () => void;
  items?: ContextMenuItem[];
}

export type ContextMenuTarget =
  | MouseEvent
  | globalThis.MouseEvent
  | { x: number; y: number }
  | { clientX: number; clientY: number };

export interface ContextMenuOpenOptions {
  closeOnScroll?: boolean;
  onSelect?: (item: ContextMenuItem) => void;
  onClose?: () => void;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

export interface ContextMenuService {
  open: (
    eventOrCoords: ContextMenuTarget,
    itemsOrContent: ContextMenuItem[] | ReactNode,
    options?: ContextMenuOpenOptions,
  ) => void;
  close: () => void;
  isOpen: boolean;
}

export interface ContextMenuProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "content" | "onSelect"> {
  items?: ContextMenuItem[];
  content?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  closeOnScroll?: boolean;
  onSelect?: (item: ContextMenuItem) => void;
}

function isActionable(item?: ContextMenuItem): boolean {
  return Boolean(item && !item.divider && !item.disabled);
}

function findNextActionable(
  list: readonly ContextMenuItem[],
  start: number,
  step: 1 | -1,
): number {
  const len = list.length;
  for (let offset = 1; offset <= len; offset += 1) {
    const idx = (start + step * offset + len) % len;
    if (isActionable(list[idx])) return idx;
  }
  return -1;
}

function findEdgeActionable(
  list: readonly ContextMenuItem[],
  fromEnd: boolean,
): number {
  if (fromEnd) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (isActionable(list[i])) return i;
    }
    return -1;
  }
  return list.findIndex((i) => isActionable(i));
}

function findItemByPath(
  list: readonly ContextMenuItem[],
  path: readonly string[],
): ContextMenuItem | undefined {
  let current: readonly ContextMenuItem[] | undefined = list;
  let found: ContextMenuItem | undefined;
  for (const key of path) {
    found = current?.find((i) => i.key === key);
    if (!found) return undefined;
    current = found.items;
  }
  return found;
}

function resolveCoordinates(target: ContextMenuTarget): { x: number; y: number } {
  if ("preventDefault" in target && typeof target.preventDefault === "function") {
    target.preventDefault();
  }
  if ("clientX" in target && "clientY" in target) {
    return { x: Math.max(8, target.clientX), y: Math.max(8, target.clientY) };
  }
  return { x: Math.max(8, target.x), y: Math.max(8, target.y) };
}

interface ContextMenuPopupProps {
  pos: { x: number; y: number };
  items?: ContextMenuItem[];
  content?: ReactNode;
  closeOnScroll: boolean;
  onSelect?: (item: ContextMenuItem) => void;
  onClose: (restoreFocus?: boolean) => void;
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
  extraProps?: HTMLAttributes<HTMLDivElement>;
}

function ContextMenuPopup({
  pos,
  items,
  content,
  closeOnScroll,
  onSelect,
  onClose,
  className = "",
  style,
  ariaLabel,
  extraProps,
}: ContextMenuPopupProps) {
  const [coords, setCoords] = useState(pos);
  const [openPath, setOpenPath] = useState<string[]>([]);
  const openPathRef = useRef<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingFocusPathRef = useRef<string[] | null>(null);
  const typeAheadRef = useRef<{ buffer: string; timer: ReturnType<typeof setTimeout> | null }>({
    buffer: "",
    timer: null,
  });

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const contentRef = useRef(content);
  contentRef.current = content;

  openPathRef.current = openPath;

  useEffect(() => {
    return () => {
      if (typeAheadRef.current.timer) clearTimeout(typeAheadRef.current.timer);
    };
  }, []);

  useEffect(() => {
    setCoords(pos);
    setOpenPath([]);
  }, [pos]);

  useEffect(() => {
    const currentItems = itemsRef.current;
    if (contentRef.current !== undefined) {
      const container = menuRef.current;
      const focusable = container?.querySelector<HTMLElement>(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      (focusable ?? container)?.focus();
      return;
    }
    if (currentItems && currentItems.length > 0) {
      const firstIdx = findEdgeActionable(currentItems, false);
      if (firstIdx >= 0 && currentItems[firstIdx]) {
        itemRefs.current[currentItems[firstIdx].key]?.focus();
      }
    }
  }, [pos]);

  useEffect(() => {
    const pendingPath = pendingFocusPathRef.current;
    if (!pendingPath || !items) return;
    pendingFocusPathRef.current = null;
    const parent = findItemByPath(items, pendingPath);
    const children = parent?.items ?? [];
    const firstIdx = findEdgeActionable(children, false);
    if (firstIdx >= 0 && children[firstIdx]) {
      itemRefs.current[children[firstIdx].key]?.focus();
    }
  }, [openPath, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const currentPath = openPathRef.current;
      if (currentPath.length > 0) {
        e.preventDefault();
        const parentKey = currentPath[currentPath.length - 1];
        setOpenPath(currentPath.slice(0, -1));
        if (parentKey) itemRefs.current[parentKey]?.focus();
        return;
      }
      onClose(true);
    };
    const onDown = (e: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose(false);
      }
    };
    const onScroll = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      onClose(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    if (closeOnScroll) {
      window.addEventListener("scroll", onScroll, true);
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      if (closeOnScroll) {
        window.removeEventListener("scroll", onScroll, true);
      }
    };
  }, [closeOnScroll, onClose]);

  useLayoutEffect(() => {
    if (!menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const nextX = Math.max(8, Math.min(coords.x, window.innerWidth - rect.width - 8));
    const nextY = Math.max(8, Math.min(coords.y, window.innerHeight - rect.height - 8));
    if (nextX !== coords.x || nextY !== coords.y) {
      setCoords({ x: nextX, y: nextY });
    }
  }, [coords]);

  const handleItemKeyDown = (
    e: ReactKeyboardEvent<HTMLButtonElement>,
    list: readonly ContextMenuItem[],
    idx: number,
    parentPath: string[],
  ) => {
    const item = list[idx];
    const hasChildren = Boolean(item?.items && item.items.length > 0);
    const depth = parentPath.length;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findNextActionable(list, idx, 1);
      if (next >= 0 && list[next]) itemRefs.current[list[next].key]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findNextActionable(list, idx, -1);
      if (prev >= 0 && list[prev]) itemRefs.current[list[prev].key]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = findEdgeActionable(list, false);
      if (first >= 0 && list[first]) itemRefs.current[list[first].key]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = findEdgeActionable(list, true);
      if (last >= 0 && list[last]) itemRefs.current[list[last].key]?.focus();
    } else if (
      hasChildren &&
      (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ")
    ) {
      e.preventDefault();
      const nextPath = [...parentPath, item.key];
      pendingFocusPathRef.current = nextPath;
      setOpenPath(nextPath);
    } else if (e.key === "ArrowLeft" && depth > 0) {
      e.preventDefault();
      const parentKey = parentPath[depth - 1];
      setOpenPath(parentPath.slice(0, depth - 1));
      if (parentKey) itemRefs.current[parentKey]?.focus();
    } else if (
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key !== " "
    ) {
      const ta = typeAheadRef.current;
      if (ta.timer) clearTimeout(ta.timer);
      ta.buffer += e.key.toLowerCase();
      ta.timer = setTimeout(() => {
        ta.buffer = "";
        ta.timer = null;
      }, 500);
      const len = list.length;
      for (let offset = 1; offset <= len; offset += 1) {
        const candidateIdx = (idx + offset) % len;
        const candidate = list[candidateIdx];
        if (
          isActionable(candidate) &&
          candidate.label?.toLowerCase().startsWith(ta.buffer)
        ) {
          e.preventDefault();
          itemRefs.current[candidate.key]?.focus();
          break;
        }
      }
    }
  };

  const renderItems = (list: readonly ContextMenuItem[], parentPath: string[]) => {
    const depth = parentPath.length;
    return list.map((item, idx) => {
      if (item.divider) {
        return (
          <div
            key={item.key}
            role="separator"
            className="ui-context-menu__divider"
          />
        );
      }

      const hasChildren = Boolean(item.items && item.items.length > 0);
      const isSubOpen = openPath[depth] === item.key;
      const itemPath = [...parentPath, item.key];

      const button = (
        <button
          key={hasChildren ? undefined : item.key}
          ref={(el) => {
            itemRefs.current[item.key] = el;
          }}
          type="button"
          role="menuitem"
          aria-haspopup={hasChildren ? "menu" : undefined}
          aria-expanded={hasChildren ? isSubOpen : undefined}
          disabled={item.disabled}
          onMouseEnter={() => {
            if (item.disabled) return;
            if (hasChildren) {
              setOpenPath(itemPath);
            } else if (openPath.length > depth) {
              setOpenPath(parentPath);
            }
          }}
          onKeyDown={(e) => handleItemKeyDown(e, list, idx, parentPath)}
          onClick={() => {
            if (item.disabled) return;
            if (hasChildren) {
              setOpenPath(isSubOpen ? parentPath : itemPath);
              return;
            }
            onClose(true);
            item.onClick?.();
            onSelect?.(item);
          }}
          className={`ui-context-menu__item ${
            item.danger ? "ui-context-menu__item--danger" : ""
          }`.trim()}
        >
          <span className="ui-context-menu__label">
            {item.image ? (
              <img
                src={item.image}
                alt={item.imageAlt ?? ""}
                className="ui-context-menu__image"
              />
            ) : (
              renderIcon(item.icon, { size: 16, color: item.iconColor })
            )}
            {item.label ? <span>{item.label}</span> : null}
          </span>
          {hasChildren ? (
            <Icon name="chevron_right" size={14} />
          ) : item.shortcut ? (
            <span className="ui-context-menu__shortcut">{item.shortcut}</span>
          ) : null}
        </button>
      );

      if (!hasChildren) return button;

      return (
        <div key={item.key} className="ui-context-menu__submenu-host">
          {button}
          {isSubOpen ? (
            <div role="menu" className="ui-context-menu ui-context-menu__submenu">
              {renderItems(item.items!, itemPath)}
            </div>
          ) : null}
        </div>
      );
    });
  };

  if (typeof document === "undefined" || !document.body) return null;

  return createPortal(
    <div
      ref={menuRef}
      role={content !== undefined ? "dialog" : "menu"}
      aria-label={ariaLabel ?? (content !== undefined ? "Context menu" : undefined)}
      tabIndex={content !== undefined ? -1 : undefined}
      className={`ui-context-menu ${
        content !== undefined ? "ui-context-menu--custom" : ""
      } ${className}`.trim()}
      style={{ top: coords.y, left: coords.x, ...style }}
      {...extraProps}
    >
      {content !== undefined ? content : renderItems(items ?? [], [])}
    </div>,
    document.body,
  );
}

const ContextMenuContext = createContext<ContextMenuService | null>(null);

interface ProviderMenuState {
  pos: { x: number; y: number };
  items?: ContextMenuItem[];
  content?: ReactNode;
  options: ContextMenuOpenOptions;
}

export function ContextMenuProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProviderMenuState | null>(null);
  const isOpenRef = useRef(false);
  isOpenRef.current = state !== null;
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef<(() => void) | undefined>(undefined);

  const close = useCallback((restoreFocus = false) => {
    setState(null);
    const cb = onCloseRef.current;
    onCloseRef.current = undefined;
    cb?.();
    if (restoreFocus && prevFocusRef.current?.isConnected) {
      prevFocusRef.current.focus();
    }
  }, []);

  const open = useCallback(
    (
      eventOrCoords: ContextMenuTarget,
      itemsOrContent: ContextMenuItem[] | ReactNode,
      options: ContextMenuOpenOptions = {},
    ) => {
      const active =
        typeof document !== "undefined"
          ? (document.activeElement as HTMLElement | null)
          : null;
      if (!isOpenRef.current || !prevFocusRef.current?.isConnected) {
        prevFocusRef.current = active;
      }
      if (isOpenRef.current) {
        const prevOnClose = onCloseRef.current;
        onCloseRef.current = undefined;
        prevOnClose?.();
      }
      const pos = resolveCoordinates(eventOrCoords);
      onCloseRef.current = options.onClose;
      if (Array.isArray(itemsOrContent)) {
        setState({ pos, items: itemsOrContent, options });
      } else {
        setState({ pos, content: itemsOrContent, options });
      }
    },
    [],
  );

  const service = useMemo<ContextMenuService>(
    () => ({
      open,
      close: () => close(false),
      isOpen: state !== null,
    }),
    [open, close, state],
  );

  return (
    <ContextMenuContext.Provider value={service}>
      {children}
      {state ? (
        <ContextMenuPopup
          pos={state.pos}
          items={state.items}
          content={state.content}
          closeOnScroll={state.options.closeOnScroll ?? true}
          onSelect={state.options.onSelect}
          onClose={close}
          className={state.options.className}
          style={state.options.style}
          ariaLabel={state.options.ariaLabel}
        />
      ) : null}
    </ContextMenuContext.Provider>
  );
}

export function useContextMenu(): ContextMenuService {
  const ctx = useContext(ContextMenuContext);
  if (!ctx) {
    throw new Error("useContextMenu must be used within a ContextMenuProvider");
  }
  return ctx;
}

export function ContextMenu({
  items = [],
  content,
  children,
  disabled = false,
  closeOnScroll = true,
  onSelect,
  className = "",
  style,
  ...rest
}: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    setPos(null);
    if (restoreFocus && prevFocusRef.current?.isConnected) {
      prevFocusRef.current.focus();
    }
  }, []);

  const handleContextMenu = (e: MouseEvent) => {
    if (disabled) return;
    e.preventDefault();
    prevFocusRef.current =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    setPos({ x: Math.max(8, e.clientX), y: Math.max(8, e.clientY) });
  };

  return (
    <>
      <div onContextMenu={handleContextMenu} className="ui-context-menu__trigger">
        {children}
      </div>
      {pos ? (
        <ContextMenuPopup
          pos={pos}
          items={content === undefined ? items : undefined}
          content={content}
          closeOnScroll={closeOnScroll}
          onSelect={onSelect}
          onClose={closeMenu}
          className={className}
          style={style}
          extraProps={rest}
        />
      ) : null}
    </>
  );
}
