import { useEffect, useId, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export interface LengthValidatorProps extends HTMLAttributes<HTMLSpanElement> {
  value: string;
  min?: number;
  max?: number;
  /** Whether an empty string is treated as valid (default `true`; pair with `RequiredValidator` or set `false` to enforce `min` on empty input). */
  allowEmpty?: boolean;
  validateOnChange?: boolean;
  text?: string;
  visible?: boolean;
}

function isValidLength(
  value: string,
  min?: number,
  max?: number,
  allowEmpty = true,
): boolean {
  const len = value.length;
  if (len === 0) return allowEmpty;
  if (min !== undefined && len < min) return false;
  if (max !== undefined && len > max) return false;
  return true;
}

export function LengthValidator({
  value,
  min,
  max,
  allowEmpty = true,
  validateOnChange,
  text,
  visible,
  className = "",
  style,
  ...rest
}: LengthValidatorProps) {
  const id = useId();
  const form = useTemplateForm();
  const valid = isValidLength(value, min, max, allowEmpty);

  const fallback =
    min !== undefined && max !== undefined
      ? `Must be between ${min} and ${max} characters`
      : min !== undefined
        ? `Must be at least ${min} characters`
        : max !== undefined
          ? `Must be at most ${max} characters`
          : "Invalid length";
  const message = text ?? fallback;

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => isValidLength(value, min, max, allowEmpty),
      () => (isValidLength(value, min, max, allowEmpty) ? null : message),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, value, min, max, allowEmpty, message]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || valid) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {message}
    </span>
  );
}
