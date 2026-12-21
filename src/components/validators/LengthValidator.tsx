import type { HTMLAttributes } from "react";
import {
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export interface LengthValidatorProps
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  value: string | null | undefined;
  min?: number;
  max?: number;
  /** Whether an empty string is treated as valid (default `true`; pair with `RequiredValidator` or set `false` to enforce `min` on empty input). */
  allowEmpty?: boolean;
  text?: string;
}

function isValidLength(
  value: string | null | undefined,
  min?: number,
  max?: number,
  allowEmpty = true,
): boolean {
  const len = (value ?? "").length;
  if (len === 0) return allowEmpty;
  if (min !== undefined && len < min) return false;
  if (max !== undefined && len > max) return false;
  return true;
}

function getFallbackMessage(min?: number, max?: number): string {
  if (min !== undefined && max !== undefined) {
    return `Must be between ${min} and ${max} characters`;
  }
  if (min !== undefined) {
    return `Must be at least ${min} characters`;
  }
  if (max !== undefined) {
    return `Must be at most ${max} characters`;
  }
  return "Invalid length";
}

export function LengthValidator({
  value,
  min,
  max,
  allowEmpty = true,
  validateOnChange,
  text,
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: LengthValidatorProps) {
  const valid = isValidLength(value, min, max, allowEmpty);
  const message = text ?? getFallbackMessage(min, max);
  const { shouldDisplay } = useFormValidator({
    validate: () => isValidLength(value, min, max, allowEmpty),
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
