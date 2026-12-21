import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type NumericFormat = "decimal" | "currency" | "percent";
export type NumericSize = "xs" | "sm" | "md" | "lg";

export interface NumericProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange" | "size"> {
  value?: number | null;
  min?: number;
  max?: number;
  step?: number;
  format?: NumericFormat;
  formatValue?: (value: number) => string;
  currency?: string;
  locale?: string;
  size?: NumericSize;
  visible?: boolean;
  textAlign?: "left" | "center" | "right";
  convertValue?: (raw: string) => number | null;
  upAriaLabel?: string;
  downAriaLabel?: string;
  immediate?: boolean;
  showUpDown?: boolean;
  invalid?: boolean;
  onChange?: (value: number | null) => void;
}

function formatNumeric(
  value: number | null | undefined,
  format: NumericFormat,
  currency: string,
  locale?: string,
  formatValue?: (value: number) => string,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  if (formatValue) return formatValue(value);
  if (format === "currency") {
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);
    } catch {
      return `${currency} ${value}`;
    }
  }
  if (format === "percent") {
    try {
      return new Intl.NumberFormat(locale, {
        style: "percent",
        maximumFractionDigits: 4,
      }).format(value / 100);
    } catch {
      return `${value}%`;
    }
  }
  return String(value);
}

export const Numeric = forwardRef<HTMLInputElement, NumericProps>(function Numeric(
  {
    value,
    min,
    max,
    step = 1,
    format = "decimal",
    formatValue,
    currency = "USD",
    locale,
    size = "lg",
    visible = true,
    textAlign,
    convertValue,
    upAriaLabel = "Increment",
    downAriaLabel = "Decrement",
    immediate = true,
    showUpDown = true,
    invalid = false,
    disabled = false,
    readOnly = false,
    onChange,
    onFocus,
    onBlur,
    onKeyDown,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState("");

  if (!visible) return null;

  const clamp = (n: number) => {
    let out = n;
    if (min !== undefined) out = Math.max(min, out);
    if (max !== undefined) out = Math.min(max, out);
    return out;
  };

  const parseRaw = (raw: string): { valid: boolean; value: number | null } => {
    if (convertValue) {
      const converted = convertValue(raw);
      return { valid: true, value: converted };
    }
    const cleaned = raw.replace(/[^0-9eE.+-]/g, "");
    if (cleaned === "") return { valid: true, value: null };
    if (cleaned === "-" || cleaned === ".") return { valid: false, value: null };
    const parsed = Number(cleaned);
    if (Number.isNaN(parsed)) return { valid: false, value: null };
    return { valid: true, value: parsed };
  };

  const bump = (delta: number) => {
    if (disabled || readOnly) return;
    const base = value ?? min ?? 0;
    const next = clamp(Number((base + delta).toFixed(6)));
    setText(String(next));
    onChange?.(next);
  };

  const setToBound = (bound: number | undefined) => {
    if (disabled || readOnly || bound === undefined) return;
    const next = clamp(bound);
    setText(String(next));
    if (next !== value) onChange?.(next);
  };

  const commitText = () => {
    if (readOnly || disabled) return;
    const res = parseRaw(text);
    if (res.valid) {
      const next = res.value === null ? null : clamp(res.value);
      if (next !== value) onChange?.(next);
    } else if (value !== null && value !== undefined && !Number.isNaN(value)) {
      const clamped = clamp(value);
      if (clamped !== value) onChange?.(clamped);
    }
  };

  const isFormatted = format !== "decimal" || Boolean(formatValue);
  const formattedText = formatNumeric(value, format, currency, locale, formatValue);
  const displayValue = focused ? text : isFormatted ? formattedText : value ?? "";

  const outOfRange =
    value !== null &&
    value !== undefined &&
    !Number.isNaN(value) &&
    ((min !== undefined && value < min) || (max !== undefined && value > max));

  const isInvalid = Boolean(invalid || outOfRange);
  const sizeClass =
    size === "xs"
      ? "ui-input--xs"
      : size === "sm"
        ? "ui-input--sm"
        : size === "md"
          ? "ui-input--md"
          : "";

  return (
    <div className="ui-numeric">
      <input
        ref={ref}
        type={isFormatted ? "text" : "number"}
        role="spinbutton"
        inputMode={isFormatted ? "decimal" : undefined}
        value={displayValue}
        min={!isFormatted ? min : undefined}
        max={!isFormatted ? max : undefined}
        step={!isFormatted ? step : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={isInvalid || undefined}
        aria-valuenow={
          value !== null && value !== undefined && !Number.isNaN(value) ? value : undefined
        }
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={isFormatted && formattedText ? formattedText : undefined}
        onFocus={(e) => {
          setFocused(true);
          setText(
            value === null || value === undefined || Number.isNaN(value) ? "" : String(value),
          );
          onFocus?.(e);
        }}
        onChange={(e) => {
          if (readOnly) return;
          const raw = convertValue ? e.target.value : e.target.value.replace(/[^0-9eE.+-]/g, "");
          setText(raw);
          if (!immediate) return;
          const res = parseRaw(raw);
          if (res.valid) onChange?.(res.value);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || disabled || readOnly) return;
          if (e.key === "ArrowUp") {
            e.preventDefault();
            bump(step);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            bump(-step);
          } else if (e.key === "Home" && min !== undefined) {
            e.preventDefault();
            setToBound(min);
          } else if (e.key === "End" && max !== undefined) {
            e.preventDefault();
            setToBound(max);
          } else if (!immediate && e.key === "Enter") {
            commitText();
          }
        }}
        onBlur={(e) => {
          setFocused(false);
          if (!immediate) {
            commitText();
          } else if (!readOnly && value !== null && value !== undefined && !Number.isNaN(value)) {
            const clamped = clamp(value);
            if (clamped !== value) onChange?.(clamped);
          }
          onBlur?.(e);
        }}
        className={`ui-input ui-input--mono ${sizeClass} ${showUpDown ? "ui-numeric__input--with-steppers" : ""} ${className}`.trim()}
        style={{ ...(textAlign ? { textAlign } : undefined), ...style }}
        {...rest}
      />
      {showUpDown ? (
        <div className="ui-numeric__steppers">
          <button
            type="button"
            disabled={disabled || readOnly}
            aria-label={upAriaLabel}
            onClick={() => bump(step)}
            className="ui-numeric__step ui-numeric__step--up"
          >
            <Icon name="keyboard_arrow_up" size={11} />
          </button>
          <button
            type="button"
            disabled={disabled || readOnly}
            aria-label={downAriaLabel}
            onClick={() => bump(-step)}
            className="ui-numeric__step"
          >
            <Icon name="keyboard_arrow_down" size={11} />
          </button>
        </div>
      ) : null}
    </div>
  );
});

Numeric.displayName = "Numeric";
