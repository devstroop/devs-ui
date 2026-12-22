import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { Children, isValidElement } from "react";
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
  item?: PanelMenuItemData;
  /** Declarative item key (used when composing children). */
  itemKey?: string;
  /** Declarative label (alias for item.label). */
  label?: string;
  text?: string;
  href?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  badge?: string | number;
  disabled?: boolean;
  onClick?: () => void;
  items?: PanelMenuItemData[];
  children?: ReactNode;
  depth?: number;
  compact?: boolean;
  stacked?: boolean;
  showArrow?: boolean;
  renderMode?: "lazy" | "keepMounted";
  activeKey?: string;
  focusedKey?: string | null;
  expandedKeys?: string[];
  onToggle?: (key: string) => void;
  onSelect?: (item: PanelMenuItemData) => void;
  onFocusKey?: (key: string) => void;
  onKeyDown?: (e: ReactKeyboardEvent<HTMLElement>, key: string) => void;
  registerRef?: (key: string, el: HTMLElement | null) => void;
}

export function PanelMenuItem({
  item,
  itemKey,
  label,
  text,
  href,
  icon,
  iconColor,
  badge,
  disabled,
  onClick,
  items,
  children,
  depth = 0,
  compact = false,
  stacked = false,
  showArrow = true,
  renderMode = "lazy",
  activeKey,
  focusedKey,
  expandedKeys = [],
  onToggle = () => {},
  onSelect,
  onFocusKey,
  onKeyDown,
  registerRef,
}: PanelMenuItemProps) {
  const resolvedItem: PanelMenuItemData =
    item ??
    {
      key: itemKey ?? (label ?? text ?? ""),
      label: label ?? text ?? "",
      href: href ?? (item as PanelMenuItemData | undefined)?.href,
      icon: icon ?? (item as PanelMenuItemData | undefined)?.icon,
      iconColor: iconColor ?? (item as PanelMenuItemData | undefined)?.iconColor,
      badge: badge ?? (item as PanelMenuItemData | undefined)?.badge,
      disabled: disabled ?? (item as PanelMenuItemData | undefined)?.disabled,
      onClick: onClick ?? (item as PanelMenuItemData | undefined)?.onClick,
      items:
        items ??
        (item as PanelMenuItemData | undefined)?.items ??
        (children ? panelMenuItemDataListFromChildren(children) : undefined),
    };

  if (!resolvedItem || !resolvedItem.label) {
    return null;
  }

  const hasChildren = Boolean(resolvedItem.items && resolvedItem.items.length > 0);
  const isExpanded = expandedKeys.includes(resolvedItem.key);
  const isActive = activeKey === resolvedItem.key;

  const className = `dx-nav-item ${isActive ? "dx-nav-item--active" : ""} ${
    resolvedItem.disabled ? "dx-panel-menu__item--disabled" : ""
  }`.trim();

  const tabIndex =
    focusedKey !== undefined
      ? resolvedItem.disabled
        ? -1
        : focusedKey === resolvedItem.key
          ? 0
          : -1
      : undefined;

  const innerContent = (
    <>
      <span className="dx-panel-menu__lead">
        {renderIcon(resolvedItem.icon, {
          size: stacked ? 20 : depth === 0 ? 18 : 16,
          color: resolvedItem.iconColor,
        })}
        <span className="dx-panel-menu__label">{resolvedItem.label}</span>
      </span>
      <span className="dx-panel-menu__trail">
        {resolvedItem.badge !== undefined ? (
          <span className="dx-nav-count">{resolvedItem.badge}</span>
        ) : null}
        {hasChildren && showArrow ? (
          <span
            className={`dx-panel-menu__chevron ${
              isExpanded ? "dx-panel-menu__chevron--expanded" : ""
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
    <div className="dx-panel-menu__node">
      {!hasChildren && resolvedItem.href && !resolvedItem.disabled ? (
        <a
          ref={(el) => registerRef?.(resolvedItem.key, el)}
          href={resolvedItem.href}
          tabIndex={tabIndex}
          title={compact ? resolvedItem.label : undefined}
          aria-label={compact ? resolvedItem.label : undefined}
          aria-current={isActive ? "page" : undefined}
          onFocus={() => onFocusKey?.(resolvedItem.key)}
          onKeyDown={(e) => onKeyDown?.(e, resolvedItem.key)}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              return;
            }
            if (onSelect || resolvedItem.onClick) {
              e.preventDefault();
              resolvedItem.onClick?.();
              onSelect?.(resolvedItem);
            }
          }}
          className={className}
        >
          {innerContent}
        </a>
      ) : (
        <button
          ref={(el) => registerRef?.(resolvedItem.key, el)}
          type="button"
          disabled={resolvedItem.disabled}
          tabIndex={tabIndex}
          title={compact ? resolvedItem.label : undefined}
          aria-label={compact ? resolvedItem.label : undefined}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-current={!hasChildren && isActive ? "page" : undefined}
          onFocus={() => onFocusKey?.(resolvedItem.key)}
          onKeyDown={(e) => onKeyDown?.(e, resolvedItem.key)}
          onClick={() => {
            if (resolvedItem.disabled) return;
            if (hasChildren) {
              onToggle(resolvedItem.key);
            } else {
              resolvedItem.onClick?.();
              onSelect?.(resolvedItem);
            }
          }}
          className={className}
        >
          {innerContent}
        </button>
      )}
      {shouldRenderChildren ? (
        <div className="dx-panel-menu__children" hidden={!isExpanded}>
          {resolvedItem.items!.map((child) => (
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

export function panelMenuItemDataFromNode(node: unknown): PanelMenuItemData | null {
  if (!isValidElement(node)) return null;
  if (node.type !== PanelMenuItem) return null;
  const props = (node.props ?? {}) as Record<string, unknown>;
  const nested = panelMenuItemDataListFromChildren(props.children as ReactNode);
  const key = String(node.key ?? props.itemKey ?? props.key ?? props.label ?? props.text ?? "");
  const label = String(props.label ?? props.text ?? (props.item as PanelMenuItemData | undefined)?.label ?? "");
  if (!label) return null;
  const base = (props.item as PanelMenuItemData | undefined) ?? ({} as PanelMenuItemData);
  return {
    key: key || label,
    label,
    href: (props.href as string | undefined) ?? base.href,
    icon: (props.icon as string | ReactNode | undefined) ?? base.icon,
    iconColor: (props.iconColor as string | undefined) ?? base.iconColor,
    badge: (props.badge as string | number | undefined) ?? base.badge,
    disabled: (props.disabled as boolean | undefined) ?? base.disabled,
    onClick: (props.onClick as (() => void) | undefined) ?? base.onClick,
    items:
      nested.length > 0
        ? nested
        : ((props.items as PanelMenuItemData[] | undefined) ?? base.items),
  };
}

export function panelMenuItemDataListFromChildren(children: ReactNode): PanelMenuItemData[] {
  const out: PanelMenuItemData[] = [];
  Children.forEach(children, (child) => {
    const data = panelMenuItemDataFromNode(child);
    if (data) out.push(data);
  });
  return out;
}

PanelMenuItem.displayName = "PanelMenuItem";
