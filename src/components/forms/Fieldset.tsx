import { forwardRef, useState, type FieldsetHTMLAttributes, type ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend?: ReactNode;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  visible?: boolean;
  icon?: string | ReactNode;
  iconColor?: string;
  headerTemplate?: ReactNode;
  summaryTemplate?: ReactNode;
  expandTitle?: string;
  collapseTitle?: string;
  expandAriaLabel?: string;
  collapseAriaLabel?: string;
  onCollapsedChange?: (collapsed: boolean) => void;
  onExpand?: () => void;
  onCollapse?: () => void;
  children: ReactNode;
}

export const Fieldset = forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(
  {
    legend,
    collapsible = false,
    collapsed: controlledCollapsed,
    defaultCollapsed = false,
    visible = true,
    icon,
    iconColor,
    headerTemplate,
    summaryTemplate,
    expandTitle = "Expand",
    collapseTitle = "Collapse",
    expandAriaLabel,
    collapseAriaLabel,
    onCollapsedChange,
    onExpand,
    onCollapse,
    className = "",
    style,
    children,
    ...rest
  },
  ref,
) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isControlled = controlledCollapsed !== undefined;
  const collapsed = isControlled ? controlledCollapsed : internalCollapsed;

  if (!visible) return null;

  const toggle = () => {
    const next = !collapsed;
    if (!isControlled) setInternalCollapsed(next);
    onCollapsedChange?.(next);
    if (next) onCollapse?.();
    else onExpand?.();
  };

  const hasLegend = Boolean(legend || headerTemplate || icon || collapsible);
  const hasVisibleLegend = Boolean(legend || headerTemplate || icon);
  const legendContent = (
    <>
      {icon ? (
        <span className="dx-fieldset__icon" aria-hidden="true">
          {renderIcon(icon, { size: 15, color: iconColor })}
        </span>
      ) : null}
      {headerTemplate ?? <span>{legend}</span>}
    </>
  );

  return (
    <fieldset
      ref={ref}
      className={`dx-fieldset ${collapsed ? "dx-fieldset--collapsed" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {hasLegend ? (
        <legend className="dx-fieldset__legend">
          {collapsible ? (
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label={
                collapsed
                  ? (expandAriaLabel ?? (!hasVisibleLegend ? expandTitle : undefined))
                  : (collapseAriaLabel ?? (!hasVisibleLegend ? collapseTitle : undefined))
              }
              title={collapsed ? expandTitle : collapseTitle}
              onClick={toggle}
              className="dx-fieldset__toggle"
            >
              <span
                className={`dx-fieldset__chevron ${collapsed ? "dx-fieldset__chevron--collapsed" : ""}`.trim()}
              >
                <Icon name="keyboard_arrow_down" size={13} />
              </span>
              {legendContent}
            </button>
          ) : (
            <span className="dx-fieldset__header">{legendContent}</span>
          )}
        </legend>
      ) : null}
      {collapsed ? (
        summaryTemplate ? (
          <div className="dx-fieldset__summary">{summaryTemplate}</div>
        ) : null
      ) : (
        children
      )}
    </fieldset>
  );
});

Fieldset.displayName = "Fieldset";
