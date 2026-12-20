import type { ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface PanelMenuItemData {
  key: string;
  label: string;
  href?: string;
  icon?: string | ReactNode;
  badge?: string | number;
  disabled?: boolean;
  onClick?: () => void;
  items?: PanelMenuItemData[];
}

export interface PanelMenuItemProps {
  item: PanelMenuItemData;
  depth?: number;
  compact?: boolean;
  activeKey?: string;
  expandedKeys: string[];
  onToggle: (key: string) => void;
  onSelect?: (item: PanelMenuItemData) => void;
}

export function PanelMenuItem({
  item,
  depth = 0,
  compact = false,
  activeKey,
  expandedKeys,
  onToggle,
  onSelect,
}: PanelMenuItemProps) {
  const hasChildren = Boolean(item.items && item.items.length > 0);
  const isExpanded = expandedKeys.includes(item.key);
  const isActive = activeKey === item.key;

  const className = `ui-nav-item ${isActive ? "ui-nav-item--active" : ""} ${
    item.disabled ? "ui-panel-menu__item--disabled" : ""
  }`.trim();

  const innerContent = (
    <>
      <span className="ui-panel-menu__lead">
        {renderIcon(item.icon, { size: depth === 0 ? 18 : 16 })}
        <span className="ui-panel-menu__label">{item.label}</span>
      </span>
      <span className="ui-panel-menu__trail">
        {item.badge !== undefined ? (
          <span className="ui-nav-count">{item.badge}</span>
        ) : null}
        {hasChildren ? (
          <span
            className={`ui-panel-menu__chevron ${isExpanded ? "ui-panel-menu__chevron--expanded" : ""}`.trim()}
          >
            <Icon name="keyboard_arrow_down" size={16} />
          </span>
        ) : null}
      </span>
    </>
  );

  return (
    <div className="ui-panel-menu__node">
      {!hasChildren && item.href && !item.disabled ? (
        <a
          href={item.href}
          title={compact ? item.label : undefined}
          aria-label={compact ? item.label : undefined}
          aria-current={isActive ? "page" : undefined}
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
          type="button"
          disabled={item.disabled}
          title={compact ? item.label : undefined}
          aria-label={compact ? item.label : undefined}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-current={!hasChildren && isActive ? "page" : undefined}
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
      {hasChildren && isExpanded ? (
        <div className="ui-panel-menu__children">
          {item.items!.map((child) => (
            <PanelMenuItem
              key={child.key}
              item={child}
              depth={depth + 1}
              compact={compact}
              activeKey={activeKey}
              expandedKeys={expandedKeys}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
