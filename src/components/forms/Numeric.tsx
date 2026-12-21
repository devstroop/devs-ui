import { useState, type InputHTMLAttributes } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type NumericFormat = "decimal" | "currency" | "percent";

export interface NumericProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  value?: number | null;
  min?: number;
  max?: number;
  step?: number;
  format?: NumericFormat;
  currency?: string;
  locale?: string;
  showUpDown?: boolean;
  invalid?: boolean;
  onChange?: (value: number | null) => void;
}

function formatNumeric(
  value: number | null | undefined,
  format: NumericFormat,
  currency: string,
  locale?: string,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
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

export function Numeric({
  value,
  min,
  max,
  step = 1,
  format = "decimal",
  currency = "USD",
  locale,
  showUpDown = true,
  invalid = false,
  disabled = false,
  readOnly = false,
  onChange,
  onFocus,
  onBlur,
  className = "",
  style,
  ...rest
}: NumericProps) {
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState("");

  const clamp = (n: number) => {
    let out = n;
    if (min !== undefined) out = Math.max(min, out);
    if (max !== undefined) out = Math.min(max, out);
    return out;
  };

  const bump = (delta: number) => {
    if (disabled || readOnly) return;
    const base = value ?? min ?? 0;
    onChange?.(clamp(Number((base + delta).toFixed(6))));
  };

  const isFormatted = format !== "decimal";
  const displayValue =
    focused
      ? text
      : isFormatted
        ? formatNumeric(value, format, currency, locale)
        : value ?? "";

  return (
    <div className="ui-numeric">
      <input
        type={isFormatted ? "text" : "number"}
        inputMode={isFormatted ? "decimal" : undefined}
        value={displayValue}
        min={!isFormatted ? min : undefined}
        max={!isFormatted ? max : undefined}
        step={!isFormatted ? step : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onFocus={(e) => {
          setFocused(true);
          setText(value === null || value === undefined || Number.isNaN(value) ? "" : String(value));
          onFocus?.(e);
        }}
        onChange={(e) => {
          if (readOnly) return;
          const raw = e.target.value.replace(/[^0-9eE.+-]/g, "");
          setText(raw);
          if (raw === "" || raw === "-" || raw === ".") {
            if (raw === "") onChange?.(null);
            return;
          }
          const parsed = Number(raw);
          if (!Number.isNaN(parsed)) onChange?.(parsed);
        }}
        onBlur={(e) => {
          setFocused(false);
          if (!readOnly && value !== null && value !== undefined && !Number.isNaN(value)) {
            const clamped = clamp(value);
            if (clamped !== value) onChange?.(clamped);
          }
          onBlur?.(e);
        }}
        className={`ui-input ui-input--mono ${showUpDown ? "ui-numeric__input--with-steppers" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      />
      {showUpDown ? (
        <div className="ui-numeric__steppers">
          <button
            type="button"
            disabled={disabled || readOnly}
            aria-label="Increment"
            onClick={() => bump(step)}
            className="ui-numeric__step ui-numeric__step--up"
          >
            <Icon name="keyboard_arrow_up" size={11} />
          </button>
          <button
            type="button"
            disabled={disabled || readOnly}
            aria-label="Decrement"
            onClick={() => bump(-step)}
            className="ui-numeric__step"
          >
            <Icon name="keyboard_arrow_down" size={11} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
