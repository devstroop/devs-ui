import { useState, type HTMLAttributes, type ReactNode, type Ref } from "react";

export interface SwitchProps extends Omit<HTMLAttributes<HTMLLabelElement>, "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  ref?: Ref<HTMLButtonElement>;
  "aria-label"?: string;
}

export function Switch({
  checked,
  defaultChecked = false,
  onChange,
  label,
  disabled = false,
  readOnly = false,
  visible = true,
  ref,
  "aria-label": ariaLabel,
  className = "",
  style,
  ...rest
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const currentChecked = isControlled ? checked : internalChecked;

  if (!visible) return null;

  const handleToggle = () => {
    if (disabled || readOnly) return;
    const next = !currentChecked;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  };

  return (
    <label
      className={`ui-switch ${disabled ? "ui-switch--disabled" : ""} ${readOnly ? "ui-switch--readonly" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={currentChecked}
        aria-readonly={readOnly || undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={handleToggle}
        className={`ui-switch__track ${currentChecked ? "ui-switch__track--checked" : ""}`.trim()}
      >
        <span className="ui-switch__thumb" />
      </button>
      {label ? <span className="ui-switch__label">{label}</span> : null}
    </label>
  );
}
