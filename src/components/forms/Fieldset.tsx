import { useState, type FieldsetHTMLAttributes, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend?: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  children: ReactNode;
}

export function Fieldset({
  legend,
  collapsible = false,
  defaultCollapsed = false,
  className = "",
  style,
  children,
  ...rest
}: FieldsetProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <fieldset className={`ui-fieldset ${className}`.trim()} style={style} {...rest}>
      {legend ? (
        <legend className="ui-fieldset__legend">
          {collapsible ? (
            <button
              type="button"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((v) => !v)}
              className="ui-fieldset__toggle"
            >
              <span
                className={`ui-fieldset__chevron ${collapsed ? "ui-fieldset__chevron--collapsed" : ""}`.trim()}
              >
                <Icon name="keyboard_arrow_down" size={13} />
              </span>
              <span>{legend}</span>
            </button>
          ) : (
            legend
          )}
        </legend>
      ) : null}
      {!collapsed ? children : null}
    </fieldset>
  );
}
