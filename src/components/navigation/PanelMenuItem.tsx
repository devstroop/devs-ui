import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface PanelMenuItemData {
  key: string;
  label: string;
  href?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  badge?: string | number;
  disabled?: boolean;
  onClick?: () => void;
  items?: PanelMenuItemData[];
}

export interface PanelMenuItemProps {
  item: PanelMenuItemData;
  depth?: number;
  compact?: boolean;
  stacked?: boolean;
  showArrow?: boolean;
  renderMode?: "lazy" | "keepMounted";
  activeKey?: string;
  focusedKey?: string | null;
  expandedKeys: string[];
  onToggle: (key: string) => void;
  onSelect?: (item: PanelMenuItemData) => void;
  onFocusKey?: (key: string) => void;
  onKeyDown?: (e: ReactKeyboardEvent<HTMLElement>, key: string) => void;
  registerRef?: (key: string, el: HTMLElement | null) => void;
}

export function PanelMenuItem({
  item,
  depth = 0,
  compact = false,
  stacked = false,
  showArrow = true,
  renderMode = "lazy",
  activeKey,
  focusedKey,
  expandedKeys,
  onToggle,
  onSelect,
  onFocusKey,
  onKeyDown,
  registerRef,
}: PanelMenuItemProps) {
  const hasChildren = Boolean(item.items && item.items.length > 0);
  const isExpanded = expandedKeys.includes(item.key);
  const isActive = activeKey === item.key;

  const className = `ui-nav-item ${isActive ? "ui-nav-item--active" : ""} ${
    item.disabled ? "ui-panel-menu__item--disabled" : ""
  }`.trim();

  const tabIndex =
    focusedKey !== undefined
      ? item.disabled
        ? -1
        : focusedKey === item.key
          ? 0
          : -1
      : undefined;

  const innerContent = (
    <>
      <span className="ui-panel-menu__lead">
        {renderIcon(item.icon, {
          size: stacked ? 20 : depth === 0 ? 18 : 16,
          color: item.iconColor,
        })}
        <span className="ui-panel-menu__label">{item.label}</span>
      </span>
      <span className="ui-panel-menu__trail">
        {item.badge !== undefined ? (
          <span className="ui-nav-count">{item.badge}</span>
        ) : null}
        {hasChildren && showArrow ? (
          <span
            className={`ui-panel-menu__chevron ${
              isExpanded ? "ui-panel-menu__chevron--expanded" : ""
            }`.trim()}
          >
            <Icon name="keyboard_arrow_down" size={16} />
          </span>
        ) : null}
      </span>
    </>
  );

  const shouldRenderChildren =
    hasChildren && (isExpanded || renderMode === "keepMounted");

  return (
    <div className="ui-panel-menu__node">
      {!hasChildren && item.href && !item.disabled ? (
        <a
          ref={(el) => registerRef?.(item.key, el)}
          href={item.href}
          tabIndex={tabIndex}
          title={compact ? item.label : undefined}
          aria-label={compact ? item.label : undefined}
          aria-current={isActive ? "page" : undefined}
          onFocus={() => onFocusKey?.(item.key)}
          onKeyDown={(e) => onKeyDown?.(e, item.key)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              return;
            }
            if (onSelect || item.onClick) {
              e.preventDefault();
              item.onClick?.();
              onSelect?.(item);
            }
          }}
          className={className}
        >
          {innerContent}
        </a>
      ) : (
        <button
          ref={(el) => registerRef?.(item.key, el)}
          type="button"
          disabled={item.disabled}
          tabIndex={tabIndex}
          title={compact ? item.label : undefined}
          aria-label={compact ? item.label : undefined}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-current={!hasChildren && isActive ? "page" : undefined}
          onFocus={() => onFocusKey?.(item.key)}
          onKeyDown={(e) => onKeyDown?.(e, item.key)}
          onClick={() => {
            if (item.disabled) return;
            if (hasChildren) {
              onToggle(item.key);
            } else {
              item.onClick?.();
              onSelect?.(item);
            }
          }}
          className={className}
        >
          {innerContent}
        </button>
      )}
      {shouldRenderChildren ? (
        <div className="ui-panel-menu__children" hidden={!isExpanded}>
          {item.items!.map((child) => (
            <PanelMenuItem
              key={child.key}
              item={child}
              depth={depth + 1}
              compact={compact}
              stacked={stacked}
              showArrow={showArrow}
              renderMode={renderMode}
              activeKey={activeKey}
              focusedKey={focusedKey}
              expandedKeys={expandedKeys}
              onToggle={onToggle}
              onSelect={onSelect}
              onFocusKey={onFocusKey}
              onKeyDown={onKeyDown}
              registerRef={registerRef}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
