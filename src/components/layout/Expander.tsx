import { useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "../fundamentals/Icons.js";

export interface ExpanderProps extends HTMLAttributes<HTMLDivElement> {
  header: ReactNode;
  icon?: ReactNode;
  expanded?: boolean;
  defaultExpanded?: boolean;
  disabled?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  children?: ReactNode;
}

export function Expander({
  header,
  icon,
  expanded: controlledExpanded,
  defaultExpanded = false,
  disabled = false,
  onExpandedChange,
  children,
  className = "",
  style,
  ...rest
}: ExpanderProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = controlledExpanded ?? internalExpanded;
  const uid = useId();
  const triggerId = `${uid}-trigger`;
  const panelId = `${uid}-panel`;

  const toggle = () => {
    if (disabled) return;
    const next = !isExpanded;
    if (controlledExpanded === undefined) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  return (
    <div
      className={`ui-expander ${isExpanded ? "ui-expander--open" : ""} ${
        disabled ? "ui-expander--disabled" : ""
      } ${className}`.trim()}
      style={style}
      {...rest}
    >
      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={toggle}
        className="ui-expander__trigger"
      >
        <span className="ui-expander__chevron" aria-hidden="true">
          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </span>
        {icon ? <span className="ui-expander__icon">{icon}</span> : null}
        <span className="ui-expander__header">{header}</span>
      </button>
      {isExpanded ? (
        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          className="ui-expander__content"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
