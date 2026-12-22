import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";
import { MenuItem, type MenuItemData } from "./MenuItem.js";

export type MenuTriggerMode = "click" | "hover";

export interface MenuProps extends HTMLAttributes<HTMLElement> {
  items: MenuItemData[];
  activeKey?: string;
  orientation?: "horizontal" | "vertical";
  trigger?: MenuTriggerMode;
  flyout?: boolean;
  isContextMenu?: boolean;
  closeOnNavigate?: boolean;
  responsive?: boolean;
  menuLabel?: string;
  onSelectItem?: (item: MenuItemData) => void;
}

function isActionable(item?: MenuItemData): boolean {
  return Boolean(item && !item.disabled && !item.divider);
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
    if (isActionable(list[idx])) return idx;
  }
  return -1;
}

function findEdgeEnabledIndex(
  list: readonly MenuItemData[],
  fromEnd: boolean,
): number {
  if (fromEnd) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (isActionable(list[i])) return i;
    }
    return -1;
  }
  return list.findIndex((item) => isActionable(item));
}

function findTypeAheadIndex(
  list: readonly MenuItemData[],
  currentIndex: number,
  query: string,
): number {
  const q = query.toLowerCase();
  const len = list.length;
  for (let offset = 1; offset <= len; offset += 1) {
    const idx = (currentIndex + offset) % len;
    const item = list[idx];
    if (isActionable(item) && item.label?.toLowerCase().startsWith(q)) {
      return idx;
    }
  }
  return -1;
}

function findItemByPath(
  list: readonly MenuItemData[],
  path: readonly string[],
): MenuItemData | undefined {
  let currentList: readonly MenuItemData[] | undefined = list;
  let found: MenuItemData | undefined;
  for (const key of path) {
    found = currentList?.find((i) => i.key === key);
    if (!found) return undefined;
    currentList = found.items;
  }
  return found;
}

export function Menu({
  items,
  activeKey,
  orientation = "horizontal",
  trigger = "click",
  flyout = false,
  isContextMenu = false,
  closeOnNavigate = true,
  responsive = false,
  menuLabel = "Menu",
  onSelectItem,
  className = "",
  style,
  ...rest
}: MenuProps) {
  const [openPath, setOpenPath] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(() =>
    findEdgeEnabledIndex(items, false),
  );

  const openPathRef = useRef<string[]>([]);
  const navRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const pendingFocusRef = useRef<{ parentPath: string[]; edge: "first" | "last" } | null>(null);
  const typeAheadRef = useRef<{ buffer: string; timer: ReturnType<typeof setTimeout> | null }>({
    buffer: "",
    timer: null,
  });

  openPathRef.current = openPath;

  const isHorizontal = orientation === "horizontal" && !flyout && !isContextMenu;
  const openKey = openPath[0] ?? null;

  const effectiveFocusedIndex =
    focusedIndex >= 0 && focusedIndex < items.length && isActionable(items[focusedIndex])
      ? focusedIndex
      : findEdgeEnabledIndex(items, false);

  useEffect(() => {
    setFocusedIndex((prev) => {
      if (prev >= 0 && prev < items.length && isActionable(items[prev])) {
        return prev;
      }
      return findEdgeEnabledIndex(items, false);
    });
  }, [items]);

  useEffect(() => {
    return () => {
      if (typeAheadRef.current.timer) clearTimeout(typeAheadRef.current.timer);
    };
  }, []);

  const focusItemKey = useCallback((key: string) => {
    itemRefs.current[key]?.focus();
  }, []);

  const focusTopIndex = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= items.length) return;
      setFocusedIndex(idx);
      const item = items[idx];
      if (item) focusItemKey(item.key);
    },
    [items, focusItemKey],
  );

  const openSubmenuAndFocus = useCallback(
    (nextPath: string[], edge: "first" | "last") => {
      pendingFocusRef.current = { parentPath: nextPath, edge };
      setOpenPath(nextPath);
    },
    [],
  );

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    const parent = findItemByPath(items, pending.parentPath);
    const children = parent?.items ?? [];
    pendingFocusRef.current = null;
    const targetIdx = findEdgeEnabledIndex(children, pending.edge === "last");
    if (targetIdx >= 0 && children[targetIdx]) {
      focusItemKey(children[targetIdx].key);
    }
  }, [openPath, items, focusItemKey]);

  useEffect(() => {
    if (openPath.length === 0 && !mobileOpen) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenPath([]);
        setMobileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const currentPath = openPathRef.current;
      if (currentPath.length > 0) {
        e.preventDefault();
        const parentKey = currentPath[currentPath.length - 1];
        setOpenPath(currentPath.slice(0, -1));
        if (parentKey) focusItemKey(parentKey);
      } else if (mobileOpen) {
        e.preventDefault();
        setMobileOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [openPath.length, mobileOpen, focusItemKey]);

  const handleTypeAhead = (
    e: ReactKeyboardEvent<HTMLElement>,
    list: readonly MenuItemData[],
    currentIdx: number,
    onMatch: (matchedIdx: number) => void,
  ): boolean => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || e.key === " ") {
      return false;
    }
    const ta = typeAheadRef.current;
    if (ta.timer) clearTimeout(ta.timer);
    ta.buffer += e.key;
    ta.timer = setTimeout(() => {
      ta.buffer = "";
      ta.timer = null;
    }, 500);
    const matchIdx = findTypeAheadIndex(list, currentIdx, ta.buffer);
    if (matchIdx >= 0) {
      e.preventDefault();
      onMatch(matchIdx);
      return true;
    }
    return false;
  };

  const handleSelectLeaf = (selected: MenuItemData, topIdx: number) => {
    if (closeOnNavigate) {
      setOpenPath([]);
      setMobileOpen(false);
    }
    onSelectItem?.(selected);
    if (closeOnNavigate && openPath.length > 0) {
      focusTopIndex(topIdx);
    }
  };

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
          setOpenPath([nextItem.key]);
        } else if (openKey) {
          setOpenPath([]);
        }
        focusTopIndex(next);
      }
    } else if (e.key === prevKey) {
      e.preventDefault();
      const prev = findNextEnabledIndex(items, idx, -1);
      if (prev >= 0) {
        const prevItem = items[prev];
        if (openKey && prevItem.items && prevItem.items.length > 0) {
          setOpenPath([prevItem.key]);
        } else if (openKey) {
          setOpenPath([]);
        }
        focusTopIndex(prev);
      }
    } else if (e.key === "Home") {
      e.preventDefault();
      focusTopIndex(findEdgeEnabledIndex(items, false));
    } else if (e.key === "End") {
      e.preventDefault();
      focusTopIndex(findEdgeEnabledIndex(items, true));
    } else if (
      hasChildren &&
      (e.key === openNextKey || e.key === "Enter" || e.key === " ")
    ) {
      e.preventDefault();
      openSubmenuAndFocus([item.key], "first");
    } else if (hasChildren && isHorizontal && e.key === "ArrowUp") {
      e.preventDefault();
      openSubmenuAndFocus([item.key], "last");
    } else {
      handleTypeAhead(e, items, idx, (matchIdx) => focusTopIndex(matchIdx));
    }
  };

  const handleSubKeyDown = (
    e: ReactKeyboardEvent<HTMLElement>,
    topIdx: number,
    parentPath: string[],
    siblings: readonly MenuItemData[],
    childIdx: number,
    child: MenuItemData,
  ) => {
    const depth = parentPath.length;
    const hasChildren = Boolean(child.items && child.items.length > 0);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findNextEnabledIndex(siblings, childIdx, 1);
      if (next >= 0 && siblings[next]) focusItemKey(siblings[next].key);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findNextEnabledIndex(siblings, childIdx, -1);
      if (prev >= 0 && siblings[prev]) focusItemKey(siblings[prev].key);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = findEdgeEnabledIndex(siblings, false);
      if (first >= 0 && siblings[first]) focusItemKey(siblings[first].key);
    } else if (e.key === "End") {
      e.preventDefault();
      const last = findEdgeEnabledIndex(siblings, true);
      if (last >= 0 && siblings[last]) focusItemKey(siblings[last].key);
    } else if (
      hasChildren &&
      (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ")
    ) {
      e.preventDefault();
      openSubmenuAndFocus([...parentPath, child.key], "first");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (depth > 1 || !isHorizontal) {
        const parentKey = parentPath[depth - 1];
        setOpenPath(parentPath.slice(0, depth - 1));
        if (parentKey) focusItemKey(parentKey);
      } else {
        const prev = findNextEnabledIndex(items, topIdx, -1);
        if (prev >= 0) {
          const prevItem = items[prev];
          if (prevItem.items && prevItem.items.length > 0) {
            setFocusedIndex(prev);
            openSubmenuAndFocus([prevItem.key], "first");
          } else {
            setOpenPath([]);
            focusTopIndex(prev);
          }
        }
      }
    } else if (e.key === "ArrowRight" && !hasChildren && isHorizontal) {
      e.preventDefault();
      const next = findNextEnabledIndex(items, topIdx, 1);
      if (next >= 0) {
        const nextItem = items[next];
        if (nextItem.items && nextItem.items.length > 0) {
          setFocusedIndex(next);
          openSubmenuAndFocus([nextItem.key], "first");
        } else {
          setOpenPath([]);
          focusTopIndex(next);
        }
      }
    } else {
      handleTypeAhead(e, siblings, childIdx, (matchIdx) => {
        if (siblings[matchIdx]) focusItemKey(siblings[matchIdx].key);
      });
    }
  };

  const renderSubmenuList = (
    list: readonly MenuItemData[],
    parentPath: string[],
    topIdx: number,
  ) => {
    const depth = parentPath.length;
    const firstEnabledIdx = findEdgeEnabledIndex(list, false);

    return (
      <div
        role="menu"
        className={`dx-menu__submenu ${
          depth > 1 ? "dx-menu__submenu--nested" : ""
        }`.trim()}
      >
        {list.map((child, childIdx) => {
          if (child.divider) {
            return (
              <div
                key={child.key}
                role="separator"
                className="dx-menu__divider"
              />
            );
          }

          const childHasChildren = Boolean(child.items && child.items.length > 0);
          const childPath = [...parentPath, child.key];
          const isChildOpen = openPath[depth] === child.key;
          const isChildActive = activeKey === child.key;
          const childTabIndex =
            !child.disabled && childIdx === firstEnabledIdx ? 0 : -1;

          if (!childHasChildren) {
            return (
              <MenuItem
                key={child.key}
                item={child}
                active={isChildActive}
                tabIndex={childTabIndex}
                itemRef={(el) => {
                  itemRefs.current[child.key] = el;
                }}
                onMouseEnter={() => {
                  if (trigger === "hover" && openPath.length > depth) {
                    setOpenPath(parentPath);
                  }
                }}
                onKeyDown={(e) =>
                  handleSubKeyDown(e, topIdx, parentPath, list, childIdx, child)
                }
                interceptNavigation={Boolean(onSelectItem)}
                onSelect={(selected) => handleSelectLeaf(selected, topIdx)}
              />
            );
          }

          return (
            <div
              key={child.key}
              className="dx-menu__entry dx-menu__entry--nested"
              onMouseEnter={() => {
                if (trigger === "hover" && !child.disabled) {
                  setOpenPath(childPath);
                }
              }}
            >
              <button
                ref={(el) => {
                  itemRefs.current[child.key] = el;
                }}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isChildOpen}
                disabled={child.disabled}
                tabIndex={childTabIndex}
                onKeyDown={(e) =>
                  handleSubKeyDown(e, topIdx, parentPath, list, childIdx, child)
                }
                onClick={() => {
                  if (child.disabled) return;
                  setOpenPath(isChildOpen ? parentPath : childPath);
                }}
                className={`dx-menu__item dx-menu__subtrigger ${
                  isChildOpen || isChildActive ? "dx-menu__item--active" : ""
                }`.trim()}
              >
                {child.template !== undefined ? (
                  child.template
                ) : (
                  <span className="dx-menu__item-label">
                    {renderIcon(child.icon, { size: 16, color: child.iconColor })}
                    {child.label ? <span>{child.label}</span> : null}
                  </span>
                )}
                <Icon name="chevron_right" size={14} />
              </button>
              {isChildOpen
                ? renderSubmenuList(child.items!, childPath, topIdx)
                : null}
            </div>
          );
        })}
      </div>
    );
  };

  const rootClasses = [
    "dx-menu",
    `dx-menu--${orientation}`,
    flyout ? "dx-menu--flyout" : "",
    responsive ? "dx-menu--responsive" : "",
    responsive && mobileOpen ? "dx-menu--mobile-open" : "",
    trigger === "hover" ? "dx-menu--hover" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav
      ref={navRef}
      role={isContextMenu ? "menu" : "menubar"}
      aria-orientation={isHorizontal ? "horizontal" : "vertical"}
      className={rootClasses}
      style={style}
      {...rest}
    >
      {responsive ? (
        <button
          type="button"
          className="dx-btn dx-btn--sm dx-menu__toggle"
          aria-expanded={mobileOpen}
          aria-label={menuLabel}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <Icon name="menu" size={16} />
          <span>{menuLabel}</span>
        </button>
      ) : null}

      <div className="dx-menu__list">
        {items.map((item, idx) => {
          if (item.divider) {
            return (
              <div
                key={item.key}
                role="separator"
                className="dx-menu__divider"
              />
            );
          }

          const hasChildren = Boolean(item.items && item.items.length > 0);
          const isOpen = openKey === item.key;
          const isActive = activeKey === item.key;
          const rovingTabIndex = item.disabled
            ? -1
            : idx === effectiveFocusedIndex
              ? 0
              : -1;

          if (!hasChildren) {
            return (
              <div key={item.key} className="dx-menu__entry">
                <MenuItem
                  item={item}
                  active={isActive}
                  tabIndex={rovingTabIndex}
                  itemRef={(el) => {
                    itemRefs.current[item.key] = el;
                  }}
                  onFocus={() => setFocusedIndex(idx)}
                  onKeyDown={(e) => handleTopKeyDown(e, idx, item)}
                  interceptNavigation={Boolean(onSelectItem)}
                  onSelect={(selected) => {
                    if (closeOnNavigate) {
                      setOpenPath([]);
                      setMobileOpen(false);
                    }
                    onSelectItem?.(selected);
                  }}
                />
              </div>
            );
          }

          return (
            <div
              key={item.key}
              className="dx-menu__entry"
              onMouseEnter={() => {
                if (trigger === "hover" && !item.disabled) setOpenPath([item.key]);
              }}
              onMouseLeave={(e) => {
                if (trigger !== "hover" || openKey !== item.key) return;
                const target = e.currentTarget as HTMLElement;
                if (target.contains(document.activeElement)) return;
                setOpenPath([]);
              }}
            >
              <button
                ref={(el) => {
                  itemRefs.current[item.key] = el;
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
                  setOpenPath(isOpen ? [] : [item.key]);
                }}
                className={`dx-menu__trigger ${
                  isOpen || isActive ? "dx-menu__trigger--active" : ""
                }`.trim()}
              >
                {item.template !== undefined ? (
                  item.template
                ) : (
                  <span className="dx-menu__trigger-label">
                    {renderIcon(item.icon, { size: 16, color: item.iconColor })}
                    {item.label ? <span>{item.label}</span> : null}
                  </span>
                )}
                <Icon
                  name={flyout || !isHorizontal ? "chevron_right" : "keyboard_arrow_down"}
                  size={12}
                />
              </button>
              {isOpen ? renderSubmenuList(item.items!, [item.key], idx) : null}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
