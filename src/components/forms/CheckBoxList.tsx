import {
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { CheckBox } from "./CheckBox.js";

export interface CheckBoxListOption<T = string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
}

export interface CheckBoxListProps<T = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: CheckBoxListOption<T>[];
  value: T[];
  orientation?: "horizontal" | "vertical";
  gap?: number | string;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
  allowSelectAll?: boolean;
  selectAllText?: string;
  disabled?: boolean;
  readOnly?: boolean;
  renderOption?: (option: CheckBoxListOption<T>, checked: boolean) => ReactNode;
  onChange: (value: T[]) => void;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function CheckBoxList<T = string>({
  options,
  value,
  orientation = "vertical",
  gap,
  align,
  justify,
  wrap,
  allowSelectAll = false,
  selectAllText = "Select All",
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
}: CheckBoxListProps<T>) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  if (!visible) return null;

  const visibleOptions = options.filter((opt) => opt.visible !== false);

  const selectableOptions = visibleOptions.filter(
    (opt) => !disabled && !opt.disabled && !readOnly && !opt.readOnly,
  );
  const allSelected =
    selectableOptions.length > 0 &&
    selectableOptions.every((opt) => value.includes(opt.value));
  const someSelected = selectableOptions.some((opt) => value.includes(opt.value));

  const toggle = (v: T, checked: boolean) => {
    if (disabled || readOnly) return;
    onChange(checked ? [...value, v] : value.filter((x) => x !== v));
  };

  const handleSelectAll = () => {
    if (disabled || readOnly || selectableOptions.length === 0) return;
    const selectableValues = new Set(selectableOptions.map((opt) => opt.value));
    if (allSelected) {
      onChange(value.filter((v) => !selectableValues.has(v)));
    } else {
      const merged = [...value];
      for (const opt of selectableOptions) {
        if (!merged.includes(opt.value)) {
          merged.push(opt.value);
        }
      }
      onChange(merged);
    }
  };

  const layoutStyle: CSSProperties = {
    ...(gap !== undefined ? { gap: typeof gap === "number" ? `${gap}px` : gap } : {}),
    ...(align !== undefined ? { alignItems: align } : {}),
    ...(justify !== undefined ? { justifyContent: justify } : {}),
    ...(wrap !== undefined ? { flexWrap: wrap ? "wrap" : "nowrap" } : {}),
    ...style,
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;

    const focusable = inputRefs.current.filter(
      (el): el is HTMLInputElement => el !== null && !el.disabled,
    );
    if (focusable.length === 0) return;

    const activeIdx = focusable.indexOf(document.activeElement as HTMLInputElement);
    if (activeIdx === -1) return;

    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      focusable[(activeIdx + 1) % focusable.length].focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      focusable[(activeIdx - 1 + focusable.length) % focusable.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      focusable[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      focusable[focusable.length - 1].focus();
    }
  };

  const offset = allowSelectAll ? 1 : 0;

  return (
    <div
      ref={ref}
      role="group"
      aria-orientation={orientation}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      className={`dx-checkbox-list dx-checkbox-list--${orientation} ${className}`.trim()}
      style={layoutStyle}
      {...rest}
    >
      {allowSelectAll ? (
        <CheckBox
          ref={(el) => {
            inputRefs.current[0] = el;
          }}
          className="dx-checkbox-list__select-all"
          label={selectAllText}
          checked={allSelected}
          indeterminate={!allSelected && someSelected}
          disabled={disabled || selectableOptions.length === 0}
          readOnly={readOnly}
          onChange={handleSelectAll}
        />
      ) : null}
      {visibleOptions.map((opt, idx) => {
        const isChecked = value.includes(opt.value);
        const itemDisabled = disabled || Boolean(opt.disabled);
        const itemReadOnly = readOnly || Boolean(opt.readOnly);
        return (
          <CheckBox
            key={`${String(opt.value)}-${idx}`}
            ref={(el) => {
              inputRefs.current[idx + offset] = el;
            }}
            label={renderOption ? renderOption(opt, isChecked) : opt.label}
            checked={isChecked}
            disabled={itemDisabled}
            readOnly={itemReadOnly}
            onChange={(checked) => {
              if (!itemReadOnly && !itemDisabled) toggle(opt.value, checked);
            }}
          />
        );
      })}
    </div>
  );
}
