import { useEffect, useId, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export interface RegexValidatorProps extends HTMLAttributes<HTMLSpanElement> {
  value: string;
  pattern: string | RegExp;
  validateOnChange?: boolean;
  text?: string;
  visible?: boolean;
}

function matchesPattern(value: string, pattern: string | RegExp): boolean {
  if (value == null || value === "") return true;
  try {
    const re =
      typeof pattern === "string"
        ? new RegExp(pattern)
        : new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""));
    return re.test(value);
  } catch {
    return false;
  }
}

export function RegexValidator({
  value,
  pattern,
  validateOnChange,
  text = "Invalid format",
  visible,
  className = "",
  style,
  ...rest
}: RegexValidatorProps) {
  const id = useId();
  const form = useTemplateForm();
  const valid = matchesPattern(value, pattern);

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => matchesPattern(value, pattern),
      () => (matchesPattern(value, pattern) ? null : text),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, value, pattern, text]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || valid) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {text}
    </span>
  );
}
