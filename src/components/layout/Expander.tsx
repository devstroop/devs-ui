import { useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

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
      className={`dx-expander ${isExpanded ? "dx-expander--open" : ""} ${
        disabled ? "dx-expander--disabled" : ""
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
        className="dx-expander__trigger"
      >
        <span className="dx-expander__chevron" aria-hidden="true">
          {isExpanded ? <Icon name="keyboard_arrow_down" size={14} /> : <Icon name="chevron_right" size={14} />}
        </span>
        {icon ? <span className="dx-expander__icon">{icon}</span> : null}
        <span className="dx-expander__header">{header}</span>
      </button>
      {isExpanded ? (
        <div
          id={panelId}
          role="region"
          aria-labelledby={triggerId}
          className="dx-expander__content"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
