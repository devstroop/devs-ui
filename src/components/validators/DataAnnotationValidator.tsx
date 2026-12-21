import { useEffect, useId, useRef, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export interface DataAnnotationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  email?: boolean;
  message?: string;
}

export interface DataAnnotationValidatorProps extends HTMLAttributes<HTMLSpanElement> {
  value: unknown;
  rules: DataAnnotationRule;
  validateOnChange?: boolean;
  visible?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "number") return Number.isNaN(value);
  return false;
}

function evaluateRules(value: unknown, rules: DataAnnotationRule): string | null {
  const customMessage = rules.message?.trim() ? rules.message : undefined;
  if (rules.required && isEmptyValue(value)) {
    return customMessage ?? "This field is required";
  }
  if (typeof value === "string" && value.length > 0) {
    if (rules.minLength !== undefined && value.length < rules.minLength) {
      return customMessage ?? `Must be at least ${rules.minLength} characters`;
    }
    if (rules.maxLength !== undefined && value.length > rules.maxLength) {
      return customMessage ?? `Must be at most ${rules.maxLength} characters`;
    }
    if (rules.email && !EMAIL_RE.test(value)) {
      return customMessage ?? "Enter a valid email address";
    }
    if (rules.pattern) {
      const stateless = new RegExp(
        rules.pattern.source,
        rules.pattern.flags.replace(/[gy]/g, ""),
      );
      if (!stateless.test(value)) {
        return customMessage ?? "Invalid format";
      }
    }
  }
  if (
    (rules.min !== undefined || rules.max !== undefined) &&
    value !== null &&
    value !== undefined &&
    (typeof value !== "string" || value.trim().length > 0)
  ) {
    const num =
      typeof value === "number"
        ? value
        : typeof value === "string"
          ? Number(value)
          : Number.NaN;
    if (Number.isNaN(num)) {
      return customMessage ?? "Enter a valid number";
    }
    if (rules.min !== undefined && num < rules.min) {
      return customMessage ?? `Must be at least ${rules.min}`;
    }
    if (rules.max !== undefined && num > rules.max) {
      return customMessage ?? `Must be at most ${rules.max}`;
    }
  }
  return null;
}

export function DataAnnotationValidator({
  value,
  rules,
  validateOnChange,
  visible,
  className = "",
  style,
  ...rest
}: DataAnnotationValidatorProps) {
  const id = useId();
  const form = useTemplateForm();
  const latestRef = useRef({ value, rules });

  useEffect(() => {
    latestRef.current = { value, rules };
  }, [value, rules]);

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => evaluateRules(latestRef.current.value, latestRef.current.rules) === null,
      () => evaluateRules(latestRef.current.value, latestRef.current.rules),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id]);

  const error = evaluateRules(value, rules);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || error === null) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {error}
    </span>
  );
}
