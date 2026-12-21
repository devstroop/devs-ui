import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Icon } from "../fundamentals/Icon.js";
import { MenuItem, type MenuItemData } from "./MenuItem.js";

export type MenuTriggerMode = "click" | "hover";

export interface MenuProps extends HTMLAttributes<HTMLElement> {
  items: MenuItemData[];
  activeKey?: string;
  orientation?: "horizontal" | "vertical";
  trigger?: MenuTriggerMode;
  responsive?: boolean;
  menuLabel?: string;
  onSelectItem?: (item: MenuItemData) => void;
}

function findNextEnabledIndex(
  list: readonly MenuItemData[],
  start: number,
  step: 1 | -1,
): number {
  const len = list.length;
  if (len === 0) return -1;
  for (let offset = 1; offset <= len; offset += 1) {
    const idx = (start + step * offset + len) % len;
    if (!list[idx]?.disabled) return idx;
  }
  return -1;
}

function findEdgeEnabledIndex(
  list: readonly MenuItemData[],
  fromEnd: boolean,
): number {
  if (fromEnd) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (!list[i]?.disabled) return i;
    }
    return -1;
  }
  return list.findIndex((item) => !item.disabled);
}

export function Menu({
  items,
  activeKey,
  orientation = "horizontal",
  trigger = "click",
  responsive = false,
  menuLabel = "Menu",
  onSelectItem,
  className = "",
  style,
  ...rest
}: MenuProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(() =>
    findEdgeEnabledIndex(items, false),
  );
  const navRef = useRef<HTMLElement>(null);
  const topRefs = useRef<Array<HTMLElement | null>>([]);
  const subRefs = useRef<Array<HTMLElement | null>>([]);
  const pendingSubFocusRef = useRef<"first" | "last" | null>(null);

  const isHorizontal = orientation === "horizontal";

  const effectiveFocusedIndex =
    focusedIndex >= 0 && focusedIndex < items.length && !items[focusedIndex]?.disabled
      ? focusedIndex
      : findEdgeEnabledIndex(items, false);

  useEffect(() => {
    topRefs.current.length = items.length;
    setFocusedIndex((prev) => {
      if (prev >= 0 && prev < items.length && !items[prev]?.disabled) {
        return prev;
      }
      return findEdgeEnabledIndex(items, false);
    });
  }, [items]);

  const focusTopIndex = useCallback((idx: number) => {
    if (idx < 0) return;
    setFocusedIndex(idx);
    topRefs.current[idx]?.focus();
  }, []);

  const openSubmenuAndFocus = useCallback(
    (key: string, edge: "first" | "last") => {
      pendingSubFocusRef.current = edge;
      setOpenKey(key);
    },
    [],
  );

  useEffect(() => {
    if (!openKey) {
      subRefs.current.length = 0;
      return;
    }
    const parent = items.find((i) => i.key === openKey);
    const children = parent?.items ?? [];
    subRefs.current.length = children.length;
    if (!pendingSubFocusRef.current) return;
    const edge = pendingSubFocusRef.current;
    pendingSubFocusRef.current = null;
    const targetIdx = findEdgeEnabledIndex(children, edge === "last");
    if (targetIdx >= 0) {
      subRefs.current[targetIdx]?.focus();
    }
  }, [openKey, items]);

  useEffect(() => {
    if (!openKey) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenKey(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenKey(null);
        topRefs.current[effectiveFocusedIndex]?.focus();
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [openKey, effectiveFocusedIndex]);

  const handleTopKeyDown = (
    e: ReactKeyboardEvent<HTMLElement>,
    idx: number,
    item: MenuItemData,
  ) => {
    const hasChildren = Boolean(item.items && item.items.length > 0);
    const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";
    const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";
    const openNextKey = isHorizontal ? "ArrowDown" : "ArrowRight";

    if (e.key === nextKey) {
      e.preventDefault();
      const next = findNextEnabledIndex(items, idx, 1);
      if (next >= 0) {
        const nextItem = items[next];
        if (openKey && nextItem.items && nextItem.items.length > 0) {
          setOpenKey(nextItem.key);
        } else if (openKey) {
          setOpenKey(null);
        }
        focusTopIndex(next);
      }
    } else if (e.key === prevKey) {
      e.preventDefault();
      const prev = findNextEnabledIndex(items, idx, -1);
      if (prev >= 0) {
        const prevItem = items[prev];
        if (openKey && prevItem.items && prevItem.items.length > 0) {
          setOpenKey(prevItem.key);
        } else if (openKey) {
          setOpenKey(null);
        }
        focusTopIndex(prev);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      focusTopIndex(findEdgeEnabledIndex(items, false));
    } else if (e.key === "End") {
      e.preventDefault();
      focusTopIndex(findEdgeEnabledIndex(items, true));
    } else if (hasChildren && (e.key === openNextKey || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openSubmenuAndFocus(item.key, "first");
    } else if (hasChildren && isHorizontal && e.key === "ArrowUp") {
      e.preventDefault();
      openSubmenuAndFocus(item.key, "last");
    } else if (e.key === "Escape" && openKey) {
      e.preventDefault();
      setOpenKey(null);
      focusTopIndex(idx);
    }
  };

  const handleSubKeyDown = (
    e: ReactKeyboardEvent<HTMLElement>,
    parentIdx: number,
    children: readonly MenuItemData[],
    childIdx: number,
  ) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findNextEnabledIndex(children, childIdx, 1);
      if (next >= 0) subRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findNextEnabledIndex(children, childIdx, -1);
      if (prev >= 0) subRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = findEdgeEnabledIndex(children, false);
      if (first >= 0) subRefs.current[first]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = findEdgeEnabledIndex(children, true);
      if (last >= 0) subRefs.current[last]?.focus();
    } else if (e.key === "Escape" || (!isHorizontal && e.key === "ArrowLeft")) {
      e.preventDefault();
      setOpenKey(null);
      focusTopIndex(parentIdx);
    } else if (isHorizontal && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      const step = e.key === "ArrowRight" ? 1 : -1;
      const next = findNextEnabledIndex(items, parentIdx, step);
      if (next >= 0) {
        const nextItem = items[next];
        if (nextItem.items && nextItem.items.length > 0) {
          setFocusedIndex(next);
          openSubmenuAndFocus(nextItem.key, "first");
        } else {
          setOpenKey(null);
          focusTopIndex(next);
        }
      }
    }
  };

  const rootClasses = [
    "ui-menu",
    `ui-menu--${orientation}`,
    responsive ? "ui-menu--responsive" : "",
    responsive && mobileOpen ? "ui-menu--mobile-open" : "",
    trigger === "hover" ? "ui-menu--hover" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav
      ref={navRef}
      role="menubar"
      aria-orientation={orientation}
      className={rootClasses}
      style={style}
      {...rest}
    >
      {responsive ? (
        <button
          type="button"
          className="ui-btn ui-btn--sm ui-menu__toggle"
          aria-expanded={mobileOpen}
          aria-label={menuLabel}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <Icon name="menu" size={16} />
          <span>{menuLabel}</span>
        </button>
      ) : null}

      <div className="ui-menu__list">
        {items.map((item, idx) => {
          const hasChildren = Boolean(item.items && item.items.length > 0);
          const isOpen = openKey === item.key;
          const isActive = activeKey === item.key;
          const rovingTabIndex = item.disabled ? -1 : idx === effectiveFocusedIndex ? 0 : -1;

          if (!hasChildren) {
            return (
              <div key={item.key} className="ui-menu__entry">
                <MenuItem
                  item={item}
                  active={isActive}
                  tabIndex={rovingTabIndex}
                  itemRef={(el) => {
                    topRefs.current[idx] = el;
                  }}
                  onFocus={() => setFocusedIndex(idx)}
                  onKeyDown={(e) => handleTopKeyDown(e, idx, item)}
                  interceptNavigation={Boolean(onSelectItem)}
                  onSelect={(selected) => {
                    setOpenKey(null);
                    setMobileOpen(false);
                    onSelectItem?.(selected);
                  }}
                />
              </div>
            );
          }

          const children = item.items!;
          const firstEnabledChildIdx = findEdgeEnabledIndex(children, false);
          return (
            <div
              key={item.key}
              className="ui-menu__entry"
              onMouseEnter={() => {
                if (trigger === "hover" && !item.disabled) setOpenKey(item.key);
              }}
              onMouseLeave={(e) => {
                if (trigger !== "hover" || openKey !== item.key) return;
                const target = e.currentTarget as HTMLElement;
                if (target.contains(document.activeElement)) return;
                setOpenKey(null);
              }}
            >
              <button
                ref={(el) => {
                  topRefs.current[idx] = el;
                }}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                disabled={item.disabled}
                tabIndex={rovingTabIndex}
                onFocus={() => setFocusedIndex(idx)}
                onKeyDown={(e) => handleTopKeyDown(e, idx, item)}
                onClick={() => {
                  if (trigger === "hover") return;
                  setOpenKey(isOpen ? null : item.key);
                }}
                className={`ui-menu__trigger ${
                  isOpen || isActive ? "ui-menu__trigger--active" : ""
                }`.trim()}
              >
                <span className="ui-menu__trigger-label">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                <Icon name="keyboard_arrow_down" size={12} />
              </button>
              {isOpen ? (
                <div role="menu" className="ui-menu__submenu">
                  {children.map((child, childIdx) => (
                    <MenuItem
                      key={child.key}
                      item={child}
                      active={activeKey === child.key}
                      tabIndex={!child.disabled && childIdx === firstEnabledChildIdx ? 0 : -1}
                      itemRef={(el) => {
                        subRefs.current[childIdx] = el;
                      }}
                      onKeyDown={(e) => handleSubKeyDown(e, idx, children, childIdx)}
                      interceptNavigation={Boolean(onSelectItem)}
                      onSelect={(selected) => {
                        setOpenKey(null);
                        setMobileOpen(false);
                        onSelectItem?.(selected);
                        focusTopIndex(idx);
                      }}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
