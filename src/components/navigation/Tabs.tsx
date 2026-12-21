import { useId, useRef, useState, type DragEvent, type HTMLAttributes, type KeyboardEvent } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type TabPosition = "top" | "bottom" | "left" | "right";

export interface TabOption {
  id: string;
  label: string;
  disabled?: boolean;
  closable?: boolean;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  tabPosition?: TabPosition;
  closable?: boolean;
  onCloseTab?: (id: string) => void;
  canChange?: (nextId: string, currentId: string) => boolean;
  allowReorder?: boolean;
  onReorder?: (tabs: TabOption[]) => void;
  scrollable?: boolean;
  panelIdPrefix?: string;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  tabPosition = "top",
  closable = false,
  onCloseTab,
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
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const isVertical = tabPosition === "left" || tabPosition === "right";

  const tryChange = (nextId: string): boolean => {
    if (nextId === activeId) return true;
    if (canChange && !canChange(nextId, activeId)) return false;
    onChange(nextId);
    return true;
  };

  const focusTab = (idx: number) => {
    const tab = tabs[idx];
    if (!tab || tab.disabled) return;
    if (tryChange(tab.id)) {
      tabRefs.current[idx]?.focus();
    }
  };

  const findEnabled = (start: number, step: 1 | -1): number => {
    const len = tabs.length;
    for (let offset = 1; offset <= len; offset += 1) {
      const idx = (start + step * offset + len) % len;
      if (!tabs[idx]?.disabled) return idx;
    }
    return -1;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const nextKey = isVertical ? "ArrowDown" : "ArrowRight";
    const prevKey = isVertical ? "ArrowUp" : "ArrowLeft";

    if (allowReorder && (e.altKey || e.ctrlKey) && (e.key === nextKey || e.key === prevKey)) {
      e.preventDefault();
      const dir = e.key === nextKey ? 1 : -1;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= tabs.length) return;
      const next = [...tabs];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      onReorder?.(next);
      requestAnimationFrame(() => tabRefs.current[targetIdx]?.focus());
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
      const first = tabs.findIndex((t) => !t.disabled);
      if (first >= 0) focusTab(first);
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = tabs.length - 1; i >= 0; i -= 1) {
        if (!tabs[i].disabled) {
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
    const fromIdx = tabs.findIndex((t) => t.id === draggedId);
    const toIdx = tabs.findIndex((t) => t.id === targetId);
    if (fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx) {
      const next = [...tabs];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      onReorder?.(next);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const rootClasses = [
    "ui-tabs",
    `ui-tabs--${tabPosition}`,
    scrollable ? "ui-tabs--scrollable" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rootClasses}
      role="tablist"
      aria-orientation={isVertical ? "vertical" : "horizontal"}
      aria-label={ariaLabel}
      style={style}
      {...rest}
    >
      {tabs.map((tab, idx) => {
        const active = tab.id === activeId;
        const isClosable = tab.closable ?? closable;
        const isDragOver = dragOverId === tab.id;

        const tabButton = (
          <button
            key={isClosable ? undefined : tab.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            id={`${baseId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={panelIdPrefix ? `${panelIdPrefix}-${tab.id}` : undefined}
            disabled={tab.disabled}
            tabIndex={
              active && !tab.disabled
                ? 0
                : !tabs.some((t) => t.id === activeId && !t.disabled) &&
                    !tab.disabled &&
                    idx === tabs.findIndex((t) => !t.disabled)
                  ? 0
                  : -1
            }
            draggable={!isClosable && allowReorder && !tab.disabled}
            className={`ui-tab ${active ? "ui-tab--active" : ""} ${
              isDragOver && !isClosable ? "ui-tab--drag-over" : ""
            }`.trim()}
            onClick={() => tryChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onDragStart={!isClosable ? (e) => handleDragStart(e, tab.id) : undefined}
            onDragOver={!isClosable ? (e) => handleDragOver(e, tab.id) : undefined}
            onDrop={!isClosable ? (e) => handleDrop(e, tab.id) : undefined}
            onDragEnd={!isClosable ? handleDragEnd : undefined}
          >
            {tab.label}
          </button>
        );

        if (!isClosable) return tabButton;

        return (
          <span
            key={tab.id}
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
              aria-label={`Close ${tab.label}`}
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
}
