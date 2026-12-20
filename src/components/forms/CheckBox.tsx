import type { InputHTMLAttributes, ReactNode } from "react";

export interface CheckBoxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  checked?: boolean;
  indeterminate?: boolean;
  label?: ReactNode;
  readOnly?: boolean;
  onChange?: (checked: boolean) => void;
}

export function CheckBox({
  checked = false,
  indeterminate = false,
  label,
  disabled = false,
  readOnly = false,
  onChange,
  className = "",
  style,
  ...rest
}: CheckBoxProps) {
  return (
    <label
      className={`ui-checkbox ${disabled ? "ui-checkbox--disabled" : ""} ${className}`.trim()}
      style={style}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-readonly={readOnly || undefined}
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        onChange={(e) => {
          if (!readOnly && !disabled) onChange?.(e.target.checked);
        }}
        className="ui-checkbox__input"
        {...rest}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
}
