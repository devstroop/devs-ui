import {
  useId,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";

export interface RadioButtonOption<T = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  visible?: boolean;
}

export interface RadioButtonListProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  name?: string;
  options: RadioButtonOption<T>[];
  value: T | null;
  orientation?: "horizontal" | "vertical";
  gap?: number | string;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  renderOption?: (option: RadioButtonOption<T>, checked: boolean) => ReactNode;
  onChange: (value: T) => void;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function RadioButtonList<T = string>({
  name,
  options,
  value,
  orientation = "vertical",
  gap,
  align,
  justify,
  wrap,
  disabled = false,
  readOnly = false,
  renderOption,
  onChange,
  visible = true,
  ref,
  className = "",
  style,
  onKeyDown,
  ...rest
}: RadioButtonListProps<T>) {
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  if (!visible) return null;

  const visibleOptions = options.filter((opt) => opt.visible !== false);

  const layoutStyle: CSSProperties = {
    ...(gap !== undefined ? { gap: typeof gap === "number" ? `${gap}px` : gap } : {}),
    ...(align !== undefined ? { alignItems: align } : {}),
    ...(justify !== undefined ? { justifyContent: justify } : {}),
    ...(wrap !== undefined ? { flexWrap: wrap ? "wrap" : "nowrap" } : {}),
    ...style,
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled || readOnly) return;

    if (e.key === "Home" || e.key === "End") {
      const enabledIndices = visibleOptions
        .map((opt, i) => (disabled || opt.disabled ? -1 : i))
        .filter((i) => i >= 0);
      if (enabledIndices.length === 0) return;

      e.preventDefault();
      const targetIdx =
        e.key === "Home" ? enabledIndices[0] : enabledIndices[enabledIndices.length - 1];
      inputRefs.current[targetIdx]?.focus();
      onChange(visibleOptions[targetIdx].value);
    }
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-orientation={orientation}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      className={`dx-radio-list dx-radio-list--${orientation} ${className}`.trim()}
      style={layoutStyle}
      {...rest}
    >
      {visibleOptions.map((opt, idx) => {
        const isDisabled = disabled || Boolean(opt.disabled);
        const isChecked = value === opt.value;
        return (
          <label
            key={`${String(opt.value)}-${idx}`}
            className={`dx-radio-list__option ${isDisabled ? "dx-radio-list__option--disabled" : ""}`.trim()}
          >
            <input
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="radio"
              name={groupName}
              checked={isChecked}
              disabled={isDisabled}
              onChange={() => {
                if (!readOnly && !isDisabled) onChange(opt.value);
              }}
              className="dx-radio-list__input"
            />
            <span className="dx-radio-list__label">
              {renderOption ? renderOption(opt, isChecked) : opt.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}
