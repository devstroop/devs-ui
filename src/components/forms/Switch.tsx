import type { HTMLAttributes, ReactNode } from "react";

export interface SwitchProps extends Omit<HTMLAttributes<HTMLLabelElement>, "onChange"> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  readOnly = false,
  "aria-label": ariaLabel,
  className = "",
  style,
  ...rest
}: SwitchProps) {
  return (
    <label
      className={`ui-switch ${disabled ? "ui-switch--disabled" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-readonly={readOnly || undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => !disabled && !readOnly && onChange(!checked)}
        className={`ui-switch__track ${checked ? "ui-switch__track--checked" : ""}`.trim()}
      >
        <span className="ui-switch__thumb" />
      </button>
      {label ? <span>{label}</span> : null}
    </label>
  );
}
