import type { HTMLAttributes, ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: string | ReactNode;
  onClick?: () => void;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: ReactNode;
}

export function Breadcrumb({
  items,
  separator,
  className = "",
  style,
  ...rest
}: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`ui-breadcrumb ${className}`.trim()}
      style={style}
      {...rest}
    >
      <ol className="ui-breadcrumb__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const content = (
            <span className="ui-breadcrumb__content">
              {renderIcon(item.icon, { size: 16 })}
              <span>{item.label}</span>
            </span>
          );

          return (
            <li key={`${item.label}-${idx}`} className="ui-breadcrumb__item">
              {isLast ? (
                <span aria-current="page" className="ui-breadcrumb__current">
                  {content}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="ui-breadcrumb__link"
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
                  type="button"
                  onClick={item.onClick}
                  className={`ui-breadcrumb__btn ${
                    item.onClick ? "ui-breadcrumb__btn--interactive" : ""
                  }`.trim()}
                >
                  {content}
                </button>
              )}
              {!isLast ? (
                <span aria-hidden="true" className="ui-breadcrumb__sep">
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
