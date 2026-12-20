import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

export interface MenuItemData {
  key: string;
  label: string;
  icon?: ReactNode;
  href?: string;
  badge?: string | number;
  disabled?: boolean;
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
  itemRef,
  onSelect,
  interceptNavigation = true,
}: MenuItemProps) {
  const handleClick = () => {
    if (item.disabled) return;
    item.onClick?.();
    onSelect?.(item);
  };

  const itemClass = [
    "ui-menu__item",
    active ? "ui-menu__item--active" : "",
    item.disabled ? "ui-menu__item--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const inner = (
    <>
      <span className="ui-menu__item-label">
        {item.icon}
        <span>{item.label}</span>
      </span>
      {item.badge !== undefined ? (
        <span className="ui-nav-count">{item.badge}</span>
      ) : null}
    </>
  );

  if (item.href && !item.disabled) {
    return (
      <a
        ref={itemRef}
        href={item.href}
        role="menuitem"
        tabIndex={tabIndex}
        className={itemClass}
        style={style}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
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
      onClick={handleClick}
    >
      {inner}
    </button>
  );
}
