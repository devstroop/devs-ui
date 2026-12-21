import type { HTMLAttributes } from "react";
import {
  toComparableNumber,
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export type NumericRangeValue = number | Date | string | null | undefined;
export type NumericRangeBound = number | Date | string;

export interface NumericRangeValidatorProps
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  /** Value to validate (`number`, `Date`, numeric/date string, or `null`/`undefined`). */
  value: NumericRangeValue;
  min?: NumericRangeBound;
  max?: NumericRangeBound;
  /** Whether `null`, `undefined`, `NaN`, or empty string is treated as valid. Defaults to `true` (note: Radzen's `AllowNull` defaults to `false`). */
  allowNull?: boolean;
  text?: string;
}

function isMissingValue(value: NumericRangeValue): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "number") return Number.isNaN(value);
  if (value instanceof Date) return Number.isNaN(value.getTime());
  if (typeof value === "string") return value.trim().length === 0;
  return false;
}

function isInRange(
  value: NumericRangeValue,
  min?: NumericRangeBound,
  max?: NumericRangeBound,
  allowNull = true,
): boolean {
  if (isMissingValue(value)) return allowNull;
  const numVal = toComparableNumber(value as NumericRangeBound);
  if (Number.isNaN(numVal)) return false;
  if (min !== undefined) {
    const numMin = toComparableNumber(min);
    if (!Number.isNaN(numMin) && numVal < numMin) return false;
  }
  if (max !== undefined) {
    const numMax = toComparableNumber(max);
    if (!Number.isNaN(numMax) && numVal > numMax) return false;
  }
  return true;
}

function formatBound(bound: NumericRangeBound): string {
  if (bound instanceof Date) {
    return Number.isNaN(bound.getTime()) ? String(bound) : bound.toISOString().slice(0, 10);
  }
  return String(bound);
}

function getFallbackMessage(
  value: NumericRangeValue,
  min?: NumericRangeBound,
  max?: NumericRangeBound,
): string {
  if (min !== undefined && max !== undefined) {
    return `Must be between ${formatBound(min)} and ${formatBound(max)}`;
  }
  if (min !== undefined) {
    return `Must be at least ${formatBound(min)}`;
  }
  if (max !== undefined) {
    return `Must be at most ${formatBound(max)}`;
  }
  return isMissingValue(value) ? "Value is required" : "Invalid value";
}

export function NumericRangeValidator({
  value,
  min,
  max,
  allowNull = true,
  validateOnChange,
  text,
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: NumericRangeValidatorProps) {
  const valid = isInRange(value, min, max, allowNull);
  const message = text ?? getFallbackMessage(value, min, max);
  const { shouldDisplay } = useFormValidator({
    validate: () => isInRange(value, min, max, allowNull),
    getMessage: () => message,
    validateOnChange,
    visible,
  });

  if (!shouldDisplay || valid) return null;

  return (
    <ValidatorMessage
      message={message}
      popup={popup}
      popupPosition={popupPosition}
      className={className}
      style={style}
      {...rest}
    />
  );
}
