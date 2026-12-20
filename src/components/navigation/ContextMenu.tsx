import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export interface ContextMenuItem {
  key: string;
  label?: string;
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
  onClick?: () => void;
}

export interface ContextMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: ContextMenuItem[];
  children: ReactNode;
  disabled?: boolean;
}

export function ContextMenu({
  items,
  children,
  disabled = false,
  className = "",
  style,
  ...rest
}: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const isActionable = (item: ContextMenuItem) => !item.divider && !item.disabled;

  const closeMenu = (restoreFocus = false) => {
    setPos(null);
    if (restoreFocus && prevFocusRef.current?.isConnected) {
      prevFocusRef.current.focus();
    }
  };

  useEffect(() => {
    itemRefs.current.length = items.length;
  }, [items]);

  useEffect(() => {
    if (!pos) return;
    const firstIdx = items.findIndex(isActionable);
    if (firstIdx >= 0) {
      itemRefs.current[firstIdx]?.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu(true);
    };
    const onDown = (e: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    const onScroll = () => closeMenu(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [pos, items]);

  useLayoutEffect(() => {
    if (!pos || !menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const nextX = Math.max(8, Math.min(pos.x, window.innerWidth - rect.width - 8));
    const nextY = Math.max(8, Math.min(pos.y, window.innerHeight - rect.height - 8));
    if (nextX !== pos.x || nextY !== pos.y) {
      setPos({ x: nextX, y: nextY });
    }
  }, [pos]);

  const handleContextMenu = (e: MouseEvent) => {
    if (disabled) return;
    e.preventDefault();
    prevFocusRef.current =
      typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null;
    setPos({ x: Math.max(8, e.clientX), y: Math.max(8, e.clientY) });
  };

  const handleItemKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const len = items.length;
    if (len === 0) return;
    const findNext = (step: 1 | -1) => {
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + step * offset + len) % len;
        const candidate = items[next];
        if (candidate && isActionable(candidate)) return next;
      }
      return -1;
    };
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findNext(1);
      if (next >= 0) itemRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findNext(-1);
      if (prev >= 0) itemRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = items.findIndex(isActionable);
      if (first >= 0) itemRefs.current[first]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = len - 1; i >= 0; i -= 1) {
        const candidate = items[i];
        if (candidate && isActionable(candidate)) {
          itemRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  return (
    <>
      <div onContextMenu={handleContextMenu} className="ui-context-menu__trigger">
        {children}
      </div>
      {pos && typeof document !== "undefined" && document.body
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              className={`ui-context-menu ${className}`.trim()}
              style={{ top: pos.y, left: pos.x, ...style }}
              {...rest}
            >
              {items.map((item, idx) =>
                item.divider ? (
                  <div
                    key={item.key}
                    role="separator"
                    className="ui-context-menu__divider"
                  />
                ) : (
                  <button
                    key={item.key}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onKeyDown={(e) => handleItemKeyDown(e, idx)}
                    onClick={() => {
                      closeMenu(true);
                      item.onClick?.();
                    }}
                    className={`ui-split__item ui-context-menu__item ${
                      item.danger ? "ui-split__item--danger" : ""
                    }`.trim()}
                  >
                    <span className="ui-context-menu__label">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.shortcut ? (
                      <span className="ui-context-menu__shortcut">{item.shortcut}</span>
                    ) : null}
                  </button>
                ),
              )}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
