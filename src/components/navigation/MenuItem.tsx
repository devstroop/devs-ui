import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { renderIcon } from "../fundamentals/Icon.js";

export interface MenuItemData {
  key: string;
  label?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  href?: string;
  target?: string;
  badge?: string | number;
  disabled?: boolean;
  divider?: boolean;
  template?: ReactNode;
  onClick?: () => void;
  items?: MenuItemData[];
}

export interface MenuItemProps {
  item: MenuItemData;
  active?: boolean;
  tabIndex?: number;
  className?: string;
  style?: CSSProperties;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  onFocus?: () => void;
  onMouseEnter?: () => void;
  itemRef?: (el: HTMLElement | null) => void;
  onSelect?: (item: MenuItemData) => void;
  /** Whether clicking an `href` item prevents default navigation when `onSelect` is provided (default `true`). */
  interceptNavigation?: boolean;
}

export function MenuItem({
  item,
  active = false,
  tabIndex,
  className = "",
  style,
  onKeyDown,
  onFocus,
  onMouseEnter,
  itemRef,
  onSelect,
  interceptNavigation = true,
}: MenuItemProps) {
  if (item.divider) {
    return (
      <div
        role="separator"
        className={`dx-menu__divider ${className}`.trim()}
        style={style}
      />
    );
  }

  const handleClick = () => {
    if (item.disabled) return;
    item.onClick?.();
    onSelect?.(item);
  };

  const itemClass = [
    "dx-menu__item",
    active ? "dx-menu__item--active" : "",
    item.disabled ? "dx-menu__item--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner =
    item.template !== undefined ? (
      item.template
    ) : (
      <>
        <span className="dx-menu__item-label">
          {renderIcon(item.icon, { size: 16, color: item.iconColor })}
          {item.label ? <span>{item.label}</span> : null}
        </span>
        {item.badge !== undefined ? (
          <span className="dx-nav-count">{item.badge}</span>
        ) : null}
      </>
    );

  if (item.href && !item.disabled) {
    return (
      <a
        ref={itemRef}
        href={item.href}
        target={item.target}
        rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
        role="menuitem"
        tabIndex={tabIndex}
        className={itemClass}
        style={style}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onMouseEnter={onMouseEnter}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
            return;
          }
          if (item.onClick || (onSelect && interceptNavigation)) {
            e.preventDefault();
          }
          handleClick();
        }}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={itemRef}
      type="button"
      role="menuitem"
      disabled={item.disabled}
      tabIndex={tabIndex}
      className={itemClass}
      style={style}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onMouseEnter={onMouseEnter}
      onClick={handleClick}
    >
      {inner}
    </button>
  );
}
