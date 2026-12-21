import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export type TabPosition =
  | "top"
  | "top-right"
  | "bottom"
  | "bottom-right"
  | "left"
  | "right";

export type TabsRenderMode = "lazy" | "keepMounted";
export type TabsOverflow = "default" | "wrap" | "scroll" | "collapse";

export interface TabOption {
  id: string;
  label: string;
  disabled?: boolean;
  closable?: boolean;
  visible?: boolean;
  icon?: string | ReactNode;
  iconColor?: string;
  badge?: ReactNode;
  template?: ReactNode;
  content?: ReactNode;
  closeTitle?: string;
  closeAriaLabel?: string;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  tabPosition?: TabPosition;
  renderMode?: TabsRenderMode;
  overflow?: TabsOverflow;
  maxVisibleTabs?: number;
  overflowButtonLabel?: string;
  overflowButtonAriaLabel?: string;
  scrollPrevAriaLabel?: string;
  scrollNextAriaLabel?: string;
  closable?: boolean;
  onCloseTab?: (id: string) => void;
  closeTitle?: string;
  closeAriaLabel?: string | ((tab: TabOption) => string);
  canChange?: (nextId: string, currentId: string) => boolean | Promise<boolean>;
  allowReorder?: boolean;
  onReorder?: (tabs: TabOption[]) => void;
  scrollable?: boolean;
  panelIdPrefix?: string;
}

const MORE_BUTTON_RESERVE_PX = 48;

export function Tabs({
  tabs,
  activeId,
  onChange,
  tabPosition = "top",
  renderMode = "lazy",
  overflow,
  maxVisibleTabs,
  overflowButtonLabel = "More tabs",
  overflowButtonAriaLabel = "More tabs",
  scrollPrevAriaLabel = "Scroll tabs backward",
  scrollNextAriaLabel = "Scroll tabs forward",
  closable = false,
  onCloseTab,
  closeTitle,
  closeAriaLabel,
  canChange,
  allowReorder = false,
  onReorder,
  scrollable = true,
  panelIdPrefix,
  className = "",
  style,
  "aria-label": ariaLabel = "View switch",
  ...rest
}: TabsProps) {
  const baseId = useId();
  const headerRef = useRef<HTMLDivElement | null>(null);
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const moreContainerRef = useRef<HTMLDivElement | null>(null);
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabItemWidthsRef = useRef<Record<string, number>>({});
  const changeSeqRef = useRef(0);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [measuredVisibleCount, setMeasuredVisibleCount] = useState<number | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  const visibleTabs = useMemo(
    () => tabs.filter((t) => t.visible !== false),
    [tabs],
  );
  const hasPanels = visibleTabs.some((t) => t.content !== undefined);
  const resolvedOverflow: TabsOverflow = overflow ?? "default";
  const isVertical = tabPosition === "left" || tabPosition === "right";
  const isRightAligned = tabPosition === "top-right" || tabPosition === "bottom-right";
  const effectivePanelIdPrefix =
    panelIdPrefix ?? (hasPanels ? `${baseId}-panel` : undefined);

  const updateScrollState = useCallback(() => {
    const el = tablistRef.current;
    if (!el) return;
    if (isVertical) {
      setCanScrollPrev(el.scrollTop > 1);
      setCanScrollNext(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
    } else {
      setCanScrollPrev(el.scrollLeft > 1);
      setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    }
  }, [isVertical]);

  useLayoutEffect(() => {
    if (resolvedOverflow !== "scroll") return;
    updateScrollState();
    const el = tablistRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => updateScrollState());
    ro.observe(el);
    return () => ro.disconnect();
  }, [resolvedOverflow, updateScrollState, visibleTabs.length]);

  const visibleTabsKey = useMemo(
    () =>
      visibleTabs
        .map((t) => {
          const badgeKey =
            typeof t.badge === "string" || typeof t.badge === "number"
              ? String(t.badge)
              : t.badge != null
                ? "node"
                : "";
          const iconKey = t.icon ? "1" : "0";
          const closableKey = (t.closable ?? closable) ? "1" : "0";
          return `${t.id}:${t.label}:${badgeKey}:${iconKey}:${closableKey}`;
        })
        .join("|"),
    [visibleTabs, closable],
  );
  const prevVisibleTabsKeyRef = useRef(visibleTabsKey);

  const recomputeCollapse = useCallback(() => {
    if (resolvedOverflow !== "collapse" || isVertical) {
      setMeasuredVisibleCount(null);
      return;
    }
    const container = headerRef.current;
    if (!container) return;
    const availableWidth = container.clientWidth;
    if (availableWidth <= 0) {
      setMeasuredVisibleCount(null);
      return;
    }

    const tabEls = tablistRef.current?.querySelectorAll<HTMLElement>("[data-tab-id]");
    tabEls?.forEach((node) => {
      const id = node.dataset.tabId;
      if (id && node.offsetWidth > 0) {
        tabItemWidthsRef.current[id] = node.offsetWidth + 2;
      }
    });

    let total = 6; // tablist padding
    let allFit = true;
    for (const tab of visibleTabs) {
      total += tabItemWidthsRef.current[tab.id] ?? 0;
      if (total > availableWidth) {
        allFit = false;
        break;
      }
    }

    if (allFit) {
      setMeasuredVisibleCount(visibleTabs.length);
      return;
    }

    const budget = Math.max(0, availableWidth - MORE_BUTTON_RESERVE_PX - 6);
    let used = 0;
    let count = 0;
    for (const tab of visibleTabs) {
      const w = tabItemWidthsRef.current[tab.id] ?? 0;
      if (count > 0 && used + w > budget) break;
      used += w;
      count += 1;
    }
    setMeasuredVisibleCount(Math.max(1, count));
  }, [resolvedOverflow, isVertical, visibleTabs]);

  useLayoutEffect(() => {
    if (resolvedOverflow !== "collapse") {
      setMeasuredVisibleCount(null);
      return;
    }
    if (prevVisibleTabsKeyRef.current !== visibleTabsKey) {
      prevVisibleTabsKeyRef.current = visibleTabsKey;
      tabItemWidthsRef.current = {};
    }
    recomputeCollapse();
    const container = headerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => recomputeCollapse());
    ro.observe(container);
    return () => ro.disconnect();
  }, [resolvedOverflow, recomputeCollapse, visibleTabsKey]);

  useEffect(() => {
    if (!moreOpen) return;
    const onDocMouseDown = (e: MouseEvent) => {
      if (
        moreContainerRef.current &&
        !moreContainerRef.current.contains(e.target as Node)
      ) {
        setMoreOpen(false);
      }
    };
    const onDocKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        moreBtnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onDocKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [moreOpen]);

  let shownTabs = visibleTabs;
  let overflowTabs: TabOption[] = [];

  if (resolvedOverflow === "collapse") {
    let limit = visibleTabs.length;
    if (maxVisibleTabs !== undefined) {
      limit = Math.min(limit, Math.max(1, maxVisibleTabs));
    }
    if (measuredVisibleCount !== null) {
      limit = Math.min(limit, Math.max(1, measuredVisibleCount));
    }

    if (limit < visibleTabs.length) {
      const shown = visibleTabs.slice(0, limit);
      const mustKeepIds = [activeId, focusedId].filter(
        (id): id is string => Boolean(id),
      );
      for (const keepId of mustKeepIds) {
        if (!shown.some((t) => t.id === keepId)) {
          const tabToKeep = visibleTabs.find((t) => t.id === keepId);
          if (tabToKeep) {
            let replaceIdx = shown.length - 1;
            while (
              replaceIdx > 0 &&
              mustKeepIds.includes(shown[replaceIdx].id)
            ) {
              replaceIdx -= 1;
            }
            shown[replaceIdx] = tabToKeep;
          }
        }
      }
      const shownSet = new Set(shown.map((t) => t.id));
      shownTabs = shown;
      overflowTabs = visibleTabs.filter((t) => !shownSet.has(t.id));
    }
  }

  const tryChange = (
    nextId: string,
    onAllowed?: () => void,
    onRejected?: () => void,
  ): void => {
    if (nextId === activeId) {
      onAllowed?.();
      return;
    }
    if (!canChange) {
      onChange(nextId);
      onAllowed?.();
      return;
    }
    const seq = (changeSeqRef.current += 1);
    const result = canChange(nextId, activeId);
    if (typeof result === "object" && result !== null && "then" in result) {
      void result.then((allowed) => {
        if (seq !== changeSeqRef.current) return;
        if (!allowed) {
          onRejected?.();
          return;
        }
        onChange(nextId);
        onAllowed?.();
      });
      return;
    }
    if (!result) {
      onRejected?.();
      return;
    }
    onChange(nextId);
    onAllowed?.();
  };

  const focusTab = (idx: number) => {
    const tab = shownTabs[idx];
    if (!tab || tab.disabled) return;
    tryChange(tab.id, () => {
      tabRefs.current[tab.id]?.focus();
    });
  };

  const findEnabled = (start: number, step: 1 | -1): number => {
    const len = shownTabs.length;
    for (let offset = 1; offset <= len; offset += 1) {
      const idx = (start + step * offset + len) % len;
      if (!shownTabs[idx]?.disabled) return idx;
    }
    return -1;
  };

  const reorderByIds = (fromId: string, toId: string) => {
    const fromIdx = tabs.findIndex((t) => t.id === fromId);
    const toIdx = tabs.findIndex((t) => t.id === toId);
    if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;
    const next = [...tabs];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onReorder?.(next);
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
    tab: TabOption,
    isClosable: boolean,
  ) => {
    const nextKey = isVertical ? "ArrowDown" : "ArrowRight";
    const prevKey = isVertical ? "ArrowUp" : "ArrowLeft";

    if (e.key === "Delete" && isClosable && !tab.disabled) {
      e.preventDefault();
      onCloseTab?.(tab.id);
      return;
    }

    if (
      allowReorder &&
      (e.altKey || e.ctrlKey) &&
      (e.key === nextKey || e.key === prevKey)
    ) {
      e.preventDefault();
      const dir = e.key === nextKey ? 1 : -1;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= shownTabs.length) return;
      reorderByIds(tab.id, shownTabs[targetIdx].id);
      requestAnimationFrame(() => tabRefs.current[tab.id]?.focus());
      return;
    }

    if (e.key === nextKey) {
      e.preventDefault();
      const next = findEnabled(idx, 1);
      if (next >= 0) focusTab(next);
    } else if (e.key === prevKey) {
      e.preventDefault();
      const prev = findEnabled(idx, -1);
      if (prev >= 0) focusTab(prev);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = shownTabs.findIndex((t) => !t.disabled);
      if (first >= 0) focusTab(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = shownTabs.length - 1; i >= 0; i -= 1) {
        if (!shownTabs[i].disabled) {
          focusTab(i);
          break;
        }
      }
    }
  };

  const handleDragStart = (e: DragEvent<HTMLElement>, id: string) => {
    if (!allowReorder) return;
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDragOver = (e: DragEvent<HTMLElement>, id: string) => {
    if (!allowReorder || !draggedId || draggedId === id) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverId(id);
  };

  const handleDrop = (e: DragEvent<HTMLElement>, targetId: string) => {
    if (!allowReorder || !draggedId || draggedId === targetId) return;
    e.preventDefault();
    reorderByIds(draggedId, targetId);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const scrollTabs = (dir: -1 | 1) => {
    const el = tablistRef.current;
    if (!el) return;
    const step = Math.max(
      120,
      Math.round((isVertical ? el.clientHeight : el.clientWidth) * 0.6),
    );
    const delta = dir * step;
    if (typeof el.scrollBy === "function") {
      el.scrollBy(
        isVertical
          ? { top: delta, behavior: "smooth" }
          : { left: delta, behavior: "smooth" },
      );
    } else if (isVertical) {
      el.scrollTop += delta;
    } else {
      el.scrollLeft += delta;
    }
    updateScrollState();
  };

  const resolveCloseAriaLabel = (tab: TabOption): string => {
    if (tab.closeAriaLabel) return tab.closeAriaLabel;
    if (typeof closeAriaLabel === "function") return closeAriaLabel(tab);
    if (typeof closeAriaLabel === "string") return closeAriaLabel;
    return `Close ${tab.label}`;
  };

  const renderTabInner = (tab: TabOption) => {
    if (tab.template !== undefined) {
      return tab.template;
    }
    return (
      <>
        {tab.icon !== undefined && tab.icon !== null && tab.icon !== false ? (
          <span className="ui-tab__icon">
            {renderIcon(tab.icon, { size: 16, color: tab.iconColor })}
          </span>
        ) : null}
        <span className="ui-tab__label">{tab.label}</span>
        {tab.badge !== undefined && tab.badge !== null ? (
          <span className="ui-tab__badge">{tab.badge}</span>
        ) : null}
      </>
    );
  };

  const needsWrapper =
    hasPanels ||
    resolvedOverflow === "scroll" ||
    resolvedOverflow === "collapse" ||
    isRightAligned;

  const isScrollableList =
    (resolvedOverflow === "default" && scrollable) ||
    resolvedOverflow === "scroll";

  const tablistClasses = [
    "ui-tabs",
    `ui-tabs--${tabPosition}`,
    isScrollableList ? "ui-tabs--scrollable" : "",
    resolvedOverflow === "wrap" ? "ui-tabs--wrap" : "",
    resolvedOverflow === "scroll" ? "ui-tabs--overflow-scroll" : "",
    resolvedOverflow === "collapse" ? "ui-tabs--overflow-collapse" : "",
    needsWrapper ? "" : className,
  ]
    .filter(Boolean)
    .join(" ");

  const firstEnabledIdx = shownTabs.findIndex((t) => !t.disabled);
  const activeIsEnabledInShown = shownTabs.some(
    (t) => t.id === activeId && !t.disabled,
  );

  const tablistElement = (
    <div
      ref={tablistRef}
      className={tablistClasses}
      role="tablist"
      aria-orientation={isVertical ? "vertical" : "horizontal"}
      aria-label={ariaLabel}
      onScroll={resolvedOverflow === "scroll" ? updateScrollState : undefined}
      style={needsWrapper ? undefined : style}
      {...(needsWrapper ? {} : rest)}
    >
      {shownTabs.map((tab, idx) => {
        const active = tab.id === activeId;
        const isClosable = tab.closable ?? closable;
        const isDragOver = dragOverId === tab.id;
        const tabIndex =
          active && !tab.disabled
            ? 0
            : !activeIsEnabledInShown && !tab.disabled && idx === firstEnabledIdx
              ? 0
              : -1;

        const tabButton = (
          <button
            key={isClosable ? undefined : tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            id={`${baseId}-tab-${tab.id}`}
            data-tab-id={isClosable ? undefined : tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={
              panelIdPrefix || (effectivePanelIdPrefix && tab.content !== undefined)
                ? `${effectivePanelIdPrefix}-${tab.id}`
                : undefined
            }
            disabled={tab.disabled}
            tabIndex={tabIndex}
            draggable={!isClosable && allowReorder && !tab.disabled}
            className={`ui-tab ${active ? "ui-tab--active" : ""} ${
              isDragOver && !isClosable ? "ui-tab--drag-over" : ""
            }`.trim()}
            onClick={() => tryChange(tab.id)}
            onFocus={() => setFocusedId(tab.id)}
            onBlur={() =>
              setFocusedId((prev) => (prev === tab.id ? null : prev))
            }
            onKeyDown={(e) => handleKeyDown(e, idx, tab, isClosable)}
            onDragStart={
              !isClosable ? (e) => handleDragStart(e, tab.id) : undefined
            }
            onDragOver={
              !isClosable ? (e) => handleDragOver(e, tab.id) : undefined
            }
            onDrop={!isClosable ? (e) => handleDrop(e, tab.id) : undefined}
            onDragEnd={!isClosable ? handleDragEnd : undefined}
          >
            {renderTabInner(tab)}
          </button>
        );

        if (!isClosable) return tabButton;

        const closeBtnAria = resolveCloseAriaLabel(tab);
        const closeBtnTitle = tab.closeTitle ?? closeTitle ?? closeBtnAria;

        return (
          <span
            key={tab.id}
            data-tab-id={tab.id}
            draggable={allowReorder && !tab.disabled}
            className={`ui-tab-item ${active ? "ui-tab-item--active" : ""} ${
              isDragOver ? "ui-tab--drag-over" : ""
            }`.trim()}
            onDragStart={(e) => handleDragStart(e, tab.id)}
            onDragOver={(e) => handleDragOver(e, tab.id)}
            onDrop={(e) => handleDrop(e, tab.id)}
            onDragEnd={handleDragEnd}
          >
            {tabButton}
            <button
              type="button"
              className="ui-tab__close"
              title={closeBtnTitle}
              aria-label={closeBtnAria}
              disabled={tab.disabled}
              draggable={false}
              onDragStart={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab?.(tab.id);
              }}
            >
              <Icon name="close" size={12} />
            </button>
          </span>
        );
      })}
    </div>
  );

  if (!needsWrapper) {
    return tablistElement;
  }

  const containerClasses = [
    "ui-tabs-container",
    `ui-tabs-container--${tabPosition}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const headerClasses = [
    "ui-tabs__header",
    isRightAligned ? "ui-tabs__header--end" : "",
    isVertical ? "ui-tabs__header--vertical" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const activeTab = visibleTabs.find((t) => t.id === activeId);

  return (
    <div className={containerClasses} style={style} {...rest}>
      <div ref={headerRef} className={headerClasses}>
        {resolvedOverflow === "scroll" ? (
          <div
            className={`ui-tabs__scroll-wrapper ${
              isVertical ? "ui-tabs__scroll-wrapper--vertical" : ""
            }`.trim()}
          >
            <button
              type="button"
              className="ui-tabs__scroll-btn"
              aria-label={scrollPrevAriaLabel}
              disabled={!canScrollPrev}
              onClick={() => scrollTabs(-1)}
            >
              <Icon
                name={isVertical ? "expand_less" : "chevron_left"}
                size={16}
              />
            </button>
            {tablistElement}
            <button
              type="button"
              className="ui-tabs__scroll-btn"
              aria-label={scrollNextAriaLabel}
              disabled={!canScrollNext}
              onClick={() => scrollTabs(1)}
            >
              <Icon
                name={isVertical ? "expand_more" : "chevron_right"}
                size={16}
              />
            </button>
          </div>
        ) : (
          tablistElement
        )}

        {resolvedOverflow === "collapse" && overflowTabs.length > 0 ? (
          <div ref={moreContainerRef} className="ui-tabs__more">
            <button
              ref={moreBtnRef}
              type="button"
              className="ui-tabs__more-btn"
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              aria-label={overflowButtonAriaLabel}
              title={overflowButtonLabel}
              onClick={() => setMoreOpen((v) => !v)}
            >
              <Icon name="more_horiz" size={16} />
            </button>
            {moreOpen ? (
              <div
                className="ui-tabs__more-menu"
                role="menu"
                aria-label={overflowButtonAriaLabel}
              >
                {overflowTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="menuitem"
                    disabled={tab.disabled}
                    className={`ui-tabs__more-item ${
                      tab.id === activeId ? "ui-tabs__more-item--active" : ""
                    }`.trim()}
                    onClick={() => {
                      setMoreOpen(false);
                      tryChange(
                        tab.id,
                        () => {
                          requestAnimationFrame(() =>
                            (tabRefs.current[tab.id] ?? moreBtnRef.current)?.focus(),
                          );
                        },
                        () => {
                          moreBtnRef.current?.focus();
                        },
                      );
                    }}
                  >
                    {renderTabInner(tab)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {hasPanels ? (
        <div className="ui-tabs__panels">
          {renderMode === "keepMounted"
            ? visibleTabs.map((tab) => {
                if (tab.content === undefined) return null;
                const active = tab.id === activeId;
                return (
                  <div
                    key={tab.id}
                    id={`${effectivePanelIdPrefix}-${tab.id}`}
                    role="tabpanel"
                    aria-labelledby={`${baseId}-tab-${tab.id}`}
                    tabIndex={0}
                    hidden={!active}
                    className="ui-tabs__panel"
                  >
                    {tab.content}
                  </div>
                );
              })
            : activeTab && activeTab.content !== undefined ? (
                <div
                  key={activeTab.id}
                  id={`${effectivePanelIdPrefix}-${activeTab.id}`}
                  role="tabpanel"
                  aria-labelledby={`${baseId}-tab-${activeTab.id}`}
                  tabIndex={0}
                  className="ui-tabs__panel"
                >
                  {activeTab.content}
                </div>
              ) : null}
        </div>
      ) : null}
    </div>
  );
}
