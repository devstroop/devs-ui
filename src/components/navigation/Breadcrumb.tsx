import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  disabled?: boolean;
  template?: ReactNode;
  onClick?: () => void;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  maxItems?: number;
  itemRender?: (
    item: BreadcrumbItem,
    info: { index: number; isLast: boolean },
  ) => ReactNode;
}

type DisplayEntry =
  | { kind: "item"; item: BreadcrumbItem; index: number }
  | { kind: "ellipsis" };

export function Breadcrumb({
  items,
  separator,
  maxItems,
  itemRender,
  className = "",
  style,
  ...rest
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const pendingFocusRef = useRef<number | null>(null);

  useEffect(() => {
    itemRefs.current.length = items.length;
  }, [items.length]);

  useEffect(() => {
    if (!expanded || pendingFocusRef.current === null) return;
    const startIdx = pendingFocusRef.current;
    pendingFocusRef.current = null;
    for (let i = startIdx; i < itemRefs.current.length; i += 1) {
      const target = itemRefs.current[i];
      if (target?.isConnected) {
        target.focus();
        return;
      }
    }
    const fallback = itemRefs.current[0];
    if (fallback?.isConnected) {
      fallback.focus();
    }
  }, [expanded]);

  const shouldCollapse =
    !expanded &&
    maxItems !== undefined &&
    maxItems >= 2 &&
    items.length > maxItems;

  const entries: DisplayEntry[] = shouldCollapse
    ? [
        { kind: "item", item: items[0], index: 0 },
        { kind: "ellipsis" },
        ...items
          .slice(items.length - (maxItems - 1))
          .map((item, offset) => ({
            kind: "item" as const,
            item,
            index: items.length - (maxItems - 1) + offset,
          })),
      ]
    : items.map((item, index) => ({ kind: "item", item, index }));

  return (
    <nav
      aria-label="Breadcrumb"
      className={`dx-breadcrumb ${className}`.trim()}
      style={style}
      {...rest}
    >
      <ol className="dx-breadcrumb__list">
        {entries.map((entry, displayIdx) => {
          const isLastEntry = displayIdx === entries.length - 1;

          if (entry.kind === "ellipsis") {
            return (
              <li key="__ellipsis__" className="dx-breadcrumb__item">
                <button
                  type="button"
                  aria-label="Show all breadcrumb items"
                  className="dx-breadcrumb__btn dx-breadcrumb__btn--interactive dx-breadcrumb__ellipsis"
                  onClick={() => {
                    pendingFocusRef.current = 1;
                    setExpanded(true);
                  }}
                >
                  …
                </button>
                <span aria-hidden="true" className="dx-breadcrumb__sep">
                  {separator ?? <Icon name="chevron_right" size={16} />}
                </span>
              </li>
            );
          }

          const { item, index } = entry;
          const isLast = index === items.length - 1;
          const defaultContent = (
            <span className="dx-breadcrumb__content">
              {renderIcon(item.icon, { size: 16, color: item.iconColor })}
              <span>{item.label}</span>
            </span>
          );
          const content =
            item.template !== undefined
              ? item.template
              : itemRender
                ? itemRender(item, { index, isLast })
                : defaultContent;

          return (
            <li
              key={`${item.label}-${index}`}
              className={`dx-breadcrumb__item ${
                item.disabled ? "dx-breadcrumb__item--disabled" : ""
              }`.trim()}
            >
              {isLast ? (
                <span aria-current="page" className="dx-breadcrumb__current">
                  {content}
                </span>
              ) : item.disabled ? (
                <span aria-disabled="true" className="dx-breadcrumb__disabled">
                  {content}
                </span>
              ) : item.href ? (
                <a
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  href={item.href}
                  className="dx-breadcrumb__link"
                  onClick={(e) => {
                    if (item.onClick) {
                      e.preventDefault();
                      item.onClick();
                    }
                  }}
                >
                  {content}
                </a>
              ) : (
                <button
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={item.onClick}
                  className={`dx-breadcrumb__btn ${
                    item.onClick ? "dx-breadcrumb__btn--interactive" : ""
                  }`.trim()}
                >
                  {content}
                </button>
              )}
              {!isLastEntry ? (
                <span aria-hidden="true" className="dx-breadcrumb__sep">
                  {separator ?? <Icon name="chevron_right" size={16} />}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
