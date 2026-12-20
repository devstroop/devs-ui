import type { HTMLAttributes, ReactNode } from "react";

export interface SelectBarOption<T = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectBarProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: SelectBarOption<T>[];
  value: T | T[];
  multiple?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (value: T | T[]) => void;
}

export function SelectBar<T = string>({
  options,
  value,
  multiple = false,
  disabled = false,
  readOnly = false,
  onChange,
  className = "",
  style,
  ...rest
}: SelectBarProps<T>) {
  const isSelected = (v: T) =>
    multiple && Array.isArray(value) ? value.includes(v) : value === v;

  const toggle = (v: T) => {
    if (disabled || readOnly) return;
    if (multiple) {
      const arr = Array.isArray(value) ? value : [];
      onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    } else {
      onChange(v);
    }
  };

  return (
    <div
      role="group"
      aria-readonly={readOnly || undefined}
      className={`ui-selectbar ${className}`.trim()}
      style={style}
      {...rest}
    >
      {options.map((opt, idx) => {
        const active = isSelected(opt.value);
        const itemDisabled = disabled || opt.disabled;
        return (
          <button
            key={`${String(opt.value)}-${idx}`}
            type="button"
            aria-pressed={active}
            disabled={itemDisabled}
            onClick={() => toggle(opt.value)}
            className={`ui-selectbar__option ${active ? "ui-selectbar__option--active" : ""}`.trim()}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
