import type { HTMLAttributes } from "react";
import { CheckBox } from "./CheckBox.js";

export interface CheckBoxListOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface CheckBoxListProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: CheckBoxListOption<T>[];
  value: T[];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (value: T[]) => void;
}

export function CheckBoxList<T = string>({
  options,
  value,
  orientation = "vertical",
  disabled = false,
  readOnly = false,
  onChange,
  className = "",
  style,
  ...rest
}: CheckBoxListProps<T>) {
  const toggle = (v: T, checked: boolean) => {
    if (disabled || readOnly) return;
    onChange(checked ? [...value, v] : value.filter((x) => x !== v));
  };

  return (
    <div
      role="group"
      aria-readonly={readOnly || undefined}
      className={`ui-checkbox-list ui-checkbox-list--${orientation} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {options.map((opt, idx) => (
        <CheckBox
          key={`${String(opt.value)}-${idx}`}
          label={opt.label}
          checked={value.includes(opt.value)}
          disabled={disabled || opt.disabled}
          readOnly={readOnly}
          onChange={(checked) => toggle(opt.value, checked)}
        />
      ))}
    </div>
  );
}
