import { useEffect, useId, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export interface NumericRangeValidatorProps extends HTMLAttributes<HTMLSpanElement> {
  value: number | null | undefined;
  min?: number;
  max?: number;
  allowNull?: boolean;
  validateOnChange?: boolean;
  text?: string;
  visible?: boolean;
}

function isInRange(
  value: number | null | undefined,
  min?: number,
  max?: number,
  allowNull = true,
): boolean {
  if (value === null || value === undefined || Number.isNaN(value)) return allowNull;
  if (min !== undefined && value < min) return false;
  if (max !== undefined && value > max) return false;
  return true;
}

export function NumericRangeValidator({
  value,
  min,
  max,
  allowNull = true,
  validateOnChange,
  text,
  visible,
  className = "",
  style,
  ...rest
}: NumericRangeValidatorProps) {
  const id = useId();
  const form = useTemplateForm();
  const valid = isInRange(value, min, max, allowNull);

  const isMissing = value === null || value === undefined;
  const fallback =
    min !== undefined && max !== undefined
      ? `Must be between ${min} and ${max}`
      : min !== undefined
        ? `Must be at least ${min}`
        : max !== undefined
          ? `Must be at most ${max}`
          : isMissing
            ? "Value is required"
            : "Invalid value";
  const message = text ?? fallback;

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => isInRange(value, min, max, allowNull),
      () => (isInRange(value, min, max, allowNull) ? null : message),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, value, min, max, allowNull, message]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || valid) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {message}
    </span>
  );
}
