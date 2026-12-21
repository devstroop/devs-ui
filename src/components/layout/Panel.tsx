import { useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  header?: ReactNode;
  subtitle?: ReactNode;
  icon?: string | ReactNode;
  iconColor?: string;
  actions?: ReactNode;
  summary?: ReactNode;
  footer?: ReactNode;
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  collapseAriaLabel?: string;
  expandAriaLabel?: string;
  collapseTitle?: string;
  expandTitle?: string;
  onCollapsedChange?: (collapsed: boolean) => void;
  children?: ReactNode;
}

export function Panel({
  header,
  subtitle,
  icon,
  iconColor,
  actions,
  summary,
  footer,
  collapsible = false,
  collapsed: controlledCollapsed,
  defaultCollapsed = false,
  collapseAriaLabel = "Collapse panel",
  expandAriaLabel = "Expand panel",
  collapseTitle,
  expandTitle,
  onCollapsedChange,
  children,
  className = "",
  style,
  ...rest
}: PanelProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed = controlledCollapsed ?? internalCollapsed;
  const uid = useId();
  const headerId = `${uid}-header`;
  const contentId = `${uid}-content`;

  const toggle = () => {
    if (!collapsible) return;
    const next = !isCollapsed;
    if (controlledCollapsed === undefined) setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  const iconNode = renderIcon(icon, { size: 18, color: iconColor });

  return (
    <section
      className={`ui-panel ${isCollapsed ? "ui-panel--collapsed" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {header || subtitle || iconNode || actions || collapsible ? (
        <div className="ui-panel__header">
          <div className="ui-panel__heading" id={headerId}>
            {iconNode ? (
              <span className="ui-panel__icon" style={iconColor ? { color: iconColor } : undefined}>
                {iconNode}
              </span>
            ) : null}
            <div className="ui-panel__titles">
              {header ? <div className="ui-panel__title">{header}</div> : null}
              {subtitle ? <div className="ui-panel__subtitle">{subtitle}</div> : null}
            </div>
          </div>
          <div className="ui-panel__actions">
            {actions}
            {collapsible ? (
              <button
                type="button"
                className="ui-panel__toggle"
                aria-expanded={!isCollapsed}
                aria-controls={contentId}
                aria-label={isCollapsed ? expandAriaLabel : collapseAriaLabel}
                title={isCollapsed ? (expandTitle ?? expandAriaLabel) : (collapseTitle ?? collapseAriaLabel)}
                onClick={toggle}
              >
                {isCollapsed ? <Icon name="chevron_right" size={15} /> : <Icon name="keyboard_arrow_down" size={15} />}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {isCollapsed ? (
        summary ? <div className="ui-panel__summary">{summary}</div> : null
      ) : (
        <>
          <div
            id={contentId}
            role="region"
            aria-labelledby={header ? headerId : undefined}
            className="ui-panel__body"
          >
            {children}
          </div>
          {footer ? <div className="ui-panel__footer">{footer}</div> : null}
        </>
      )}
    </section>
  );
}
