import type { HTMLAttributes } from "react";
import {
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export interface RequiredValidatorProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "defaultValue">,
    ValidatorBaseProps {
  value: unknown;
  /** Sentinel value treated as empty (e.g. `0` for an unselected ID or a default `Date`). */
  defaultValue?: unknown;
  text?: string;
}

function isEqualDefault(a: unknown, b: unknown): boolean {
  if (a instanceof Date && b instanceof Date) {
    return Object.is(a.getTime(), b.getTime());
  }
  return Object.is(a, b);
}

function isPresent(value: unknown, defaultValue?: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "number" && Number.isNaN(value)) return false;
  if (value instanceof Date && Number.isNaN(value.getTime())) return false;
  if (defaultValue !== undefined && isEqualDefault(value, defaultValue)) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export function RequiredValidator({
  value,
  defaultValue,
  validateOnChange,
  text = "This field is required",
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: RequiredValidatorProps) {
  const valid = isPresent(value, defaultValue);
  const { shouldDisplay } = useFormValidator({
    validate: () => isPresent(value, defaultValue),
    getMessage: () => text,
    validateOnChange,
    visible,
  });

  if (!shouldDisplay || valid) return null;

  return (
    <ValidatorMessage
      message={text}
      popup={popup}
      popupPosition={popupPosition}
      className={className}
      style={style}
      {...rest}
    />
  );
}
