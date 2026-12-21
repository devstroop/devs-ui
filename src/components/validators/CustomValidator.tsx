import { useEffect, useId, useRef, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export interface CustomValidatorProps extends HTMLAttributes<HTMLSpanElement> {
  validate: () => boolean;
  validateOnChange?: boolean;
  text: string;
  visible?: boolean;
}

function runValidate(fn: () => boolean): boolean {
  try {
    return Boolean(fn());
  } catch {
    return false;
  }
}

export function CustomValidator({
  validate,
  validateOnChange,
  text,
  visible,
  className = "",
  style,
  ...rest
}: CustomValidatorProps) {
  const id = useId();
  const form = useTemplateForm();
  const validateRef = useRef(validate);

  useEffect(() => {
    validateRef.current = validate;
  }, [validate]);

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => runValidate(validateRef.current),
      () => (runValidate(validateRef.current) ? null : text),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, text]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || runValidate(validate)) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {text}
    </span>
  );
}
