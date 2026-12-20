import { useId, type HTMLAttributes } from "react";

export interface RadioButtonOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface RadioButtonListProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  name?: string;
  options: RadioButtonOption<T>[];
  value: T | null;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (value: T) => void;
}

export function RadioButtonList<T = string>({
  name,
  options,
  value,
  orientation = "vertical",
  disabled = false,
  readOnly = false,
  onChange,
  className = "",
  style,
  ...rest
}: RadioButtonListProps<T>) {
  const generatedName = useId();
  const groupName = name ?? generatedName;

  return (
    <div
      role="radiogroup"
      aria-readonly={readOnly || undefined}
      className={`ui-radio-list ui-radio-list--${orientation} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {options.map((opt, idx) => {
        const isDisabled = disabled || opt.disabled;
        return (
          <label
            key={`${String(opt.value)}-${idx}`}
            className={`ui-radio-list__option ${isDisabled ? "ui-radio-list__option--disabled" : ""}`.trim()}
          >
            <input
              type="radio"
              name={groupName}
              checked={value === opt.value}
              disabled={isDisabled}
              onChange={() => {
                if (!readOnly && !isDisabled) onChange(opt.value);
              }}
              className="ui-radio-list__input"
            />
            <span>{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}
