import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type AccordionRenderMode = "lazy" | "keepMounted";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  icon?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  items: AccordionItem[];
  multiple?: boolean;
  renderMode?: AccordionRenderMode;
  defaultExpandedIds?: string[];
  expandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
}

export function Accordion({
  items,
  multiple = false,
  renderMode = "lazy",
  defaultExpandedIds = [],
  expandedIds,
  onExpandedChange,
  className = "",
  style,
  ...rest
}: AccordionProps) {
  const baseId = useId();
  const [internalIds, setInternalIds] = useState<string[]>(defaultExpandedIds);
  const headerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const openIds = expandedIds ?? internalIds;

  useEffect(() => {
    headerRefs.current.length = items.length;
  }, [items.length]);

  const toggle = (id: string) => {
    const isOpen = openIds.includes(id);
    const next = isOpen
      ? openIds.filter((x) => x !== id)
      : multiple
        ? [...openIds, id]
        : [id];
    if (expandedIds === undefined) setInternalIds(next);
    onExpandedChange?.(next);
  };

  const findEnabled = (start: number, step: 1 | -1): number => {
    const len = items.length;
    for (let offset = 1; offset <= len; offset += 1) {
      const idx = (start + step * offset + len) % len;
      if (!items[idx]?.disabled) return idx;
    }
    return -1;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findEnabled(idx, 1);
      if (next >= 0) headerRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findEnabled(idx, -1);
      if (prev >= 0) headerRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = items.findIndex((i) => !i.disabled);
      if (first >= 0) headerRefs.current[first]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!items[i]?.disabled) {
          headerRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  return (
    <div className={`ui-accordion ${className}`.trim()} style={style} {...rest}>
      {items.map((item, idx) => {
        const isOpen = openIds.includes(item.id);
        const headerId = `${baseId}-head-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        const shouldRender = isOpen || renderMode === "keepMounted";
        return (
          <div key={item.id} className="ui-accordion__item">
            <button
              ref={(el) => {
                headerRefs.current[idx] = el;
              }}
              id={headerId}
              type="button"
              disabled={item.disabled}
              aria-expanded={isOpen}
              aria-controls={shouldRender ? panelId : undefined}
              onClick={() => toggle(item.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`ui-accordion__header ${
                isOpen ? "ui-accordion__header--open" : ""
              }`.trim()}
            >
              <span className="ui-accordion__title">
                {item.icon}
                {item.title}
              </span>
              <span className="ui-accordion__chevron" aria-hidden="true">
                <Icon name="keyboard_arrow_down" size={14} />
              </span>
            </button>
            {shouldRender ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                hidden={!isOpen}
                className="ui-accordion__content"
              >
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
