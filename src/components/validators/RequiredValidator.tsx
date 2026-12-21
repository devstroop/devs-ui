import { useEffect, useId, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export interface RequiredValidatorProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "defaultValue"> {
  value: unknown;
  /** Sentinel primitive value treated as empty (compared with `===`, e.g. `0` for an unselected ID). */
  defaultValue?: unknown;
  validateOnChange?: boolean;
  text?: string;
  visible?: boolean;
}

function isPresent(value: unknown, defaultValue?: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (defaultValue !== undefined && value === defaultValue) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

export function RequiredValidator({
  value,
  defaultValue,
  validateOnChange,
  text = "This field is required",
  visible,
  className = "",
  style,
  ...rest
}: RequiredValidatorProps) {
  const id = useId();
  const form = useTemplateForm();
  const valid = isPresent(value, defaultValue);

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => isPresent(value, defaultValue),
      () => (isPresent(value, defaultValue) ? null : text),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, value, defaultValue, text]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || valid) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {text}
    </span>
  );
}
