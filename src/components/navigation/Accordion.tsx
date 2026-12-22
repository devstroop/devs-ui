import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export type AccordionRenderMode = "lazy" | "keepMounted";

export interface AccordionRef {
  expandAll: () => void;
  collapseAll: () => void;
  expand: (id: string) => void;
  collapse: (id: string) => void;
}

export interface AccordionItem {
  id: string;
  title: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  content: ReactNode;
  disabled?: boolean;
  expandTitle?: string;
  collapseTitle?: string;
  expandAriaLabel?: string;
  collapseAriaLabel?: string;
}

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  items: AccordionItem[];
  multiple?: boolean;
  renderMode?: AccordionRenderMode;
  ariaLevel?: number;
  defaultExpandedIds?: string[];
  expandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  onExpand?: (id: string) => void;
  onCollapse?: (id: string) => void;
  ref?: Ref<AccordionRef>;
}

export function Accordion({
  items,
  multiple = false,
  renderMode = "lazy",
  ariaLevel = 3,
  defaultExpandedIds = [],
  expandedIds,
  onExpandedChange,
  onExpand,
  onCollapse,
  ref,
  className = "",
  style,
  ...rest
}: AccordionProps) {
  const baseId = useId();
  const [internalIds, setInternalIds] = useState<string[]>(defaultExpandedIds);
  const headerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const openIds = expandedIds ?? internalIds;
  const openIdsRef = useRef<string[]>(openIds);
  // Reset to committed prop/state on every render (including same-reference rejections)
  // while still letting synchronous back-to-back calls in applyIds accumulate before re-render.
  openIdsRef.current = openIds;

  useEffect(() => {
    headerRefs.current.length = items.length;
  }, [items.length]);

  const applyIds = (next: string[]) => {
    const prev = openIdsRef.current;
    const prevSet = new Set(prev);
    const nextSet = new Set(next);
    openIdsRef.current = next;
    if (expandedIds === undefined) {
      setInternalIds(next);
    }
    onExpandedChange?.(next);
    for (const id of next) {
      if (!prevSet.has(id)) onExpand?.(id);
    }
    for (const id of prev) {
      if (!nextSet.has(id)) onCollapse?.(id);
    }
  };

  const toggle = (id: string) => {
    const current = openIdsRef.current;
    const isOpen = current.includes(id);
    const next = isOpen
      ? current.filter((x) => x !== id)
      : multiple
        ? [...current, id]
        : [id];
    applyIds(next);
  };

  useImperativeHandle(ref, () => ({
    expandAll: () => {
      const enabledIds = items.filter((i) => !i.disabled).map((i) => i.id);
      applyIds(multiple ? enabledIds : enabledIds.slice(0, 1));
    },
    collapseAll: () => {
      applyIds([]);
    },
    expand: (id: string) => {
      const target = items.find((i) => i.id === id);
      const current = openIdsRef.current;
      if (!target || target.disabled || current.includes(id)) return;
      applyIds(multiple ? [...current, id] : [id]);
    },
    collapse: (id: string) => {
      const current = openIdsRef.current;
      if (!current.includes(id)) return;
      applyIds(current.filter((x) => x !== id));
    },
  }));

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
    <div className={`dx-accordion ${className}`.trim()} style={style} {...rest}>
      {items.map((item, idx) => {
        const isOpen = openIds.includes(item.id);
        const headerId = `${baseId}-head-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        const shouldRender = isOpen || renderMode === "keepMounted";
        const btnTitle = isOpen ? item.collapseTitle : item.expandTitle;
        const btnAriaLabel = isOpen ? item.collapseAriaLabel : item.expandAriaLabel;

        return (
          <div key={item.id} className="dx-accordion__item">
            <div
              role="heading"
              aria-level={ariaLevel}
              className="dx-accordion__heading"
            >
              <button
                ref={(el) => {
                  headerRefs.current[idx] = el;
                }}
                id={headerId}
                type="button"
                disabled={item.disabled}
                title={btnTitle}
                aria-label={btnAriaLabel}
                aria-expanded={isOpen}
                aria-controls={shouldRender ? panelId : undefined}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`dx-accordion__header ${
                  isOpen ? "dx-accordion__header--open" : ""
                }`.trim()}
              >
                <span className="dx-accordion__title">
                  {renderIcon(item.icon, { size: 16, color: item.iconColor })}
                  {item.title}
                </span>
                <span className="dx-accordion__chevron" aria-hidden="true">
                  <Icon name="keyboard_arrow_down" size={14} />
                </span>
              </button>
            </div>
            {shouldRender ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                hidden={!isOpen}
                className="dx-accordion__content"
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
