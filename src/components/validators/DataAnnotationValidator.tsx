import type { HTMLAttributes } from "react";
import {
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export interface DataAnnotationRule {
  required?: boolean;
  requiredMessage?: string;
  minLength?: number;
  minLengthMessage?: string;
  maxLength?: number;
  maxLengthMessage?: string;
  min?: number;
  minMessage?: string;
  max?: number;
  maxMessage?: string;
  pattern?: RegExp | string;
  patternMessage?: string;
  email?: boolean;
  emailMessage?: string;
  url?: boolean;
  urlMessage?: string;
  phone?: boolean;
  phoneMessage?: string;
  compareTo?: unknown;
  compareToMessage?: string;
  custom?: (value: unknown) => boolean | string;
  customMessage?: string;
  /** Global fallback error message emitted once when any rule without a specific per-rule message fails. */
  message?: string;
}

export interface DataAnnotationValidatorProps
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  value: unknown;
  rules: DataAnnotationRule;
  /** Separator used to join multiple failing rule messages. Defaults to `" and "`. */
  messageSeparator?: string;
  /** Override text rendered whenever any rule fails. */
  text?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s().-]{7,20}$/;

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "number") return Number.isNaN(value);
  if (value instanceof Date) return Number.isNaN(value.getTime());
  return false;
}

function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidPhone(value: string): boolean {
  if (!PHONE_RE.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function areEqualValues(a: unknown, b: unknown): boolean {
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }
  return a === b;
}

function evaluateRules(
  value: unknown,
  rules: DataAnnotationRule,
  messageSeparator = " and ",
  textOverride?: string,
): string | null {
  const globalMessage = rules.message?.trim() ? rules.message : undefined;
  const errors: string[] = [];

  if (rules.required && isEmptyValue(value)) {
    errors.push(rules.requiredMessage ?? globalMessage ?? "This field is required");
  }

  if (typeof value === "string" && value.length > 0) {
    if (rules.minLength !== undefined && value.length < rules.minLength) {
      errors.push(
        rules.minLengthMessage ??
          globalMessage ??
          `Must be at least ${rules.minLength} characters`,
      );
    }
    if (rules.maxLength !== undefined && value.length > rules.maxLength) {
      errors.push(
        rules.maxLengthMessage ??
          globalMessage ??
          `Must be at most ${rules.maxLength} characters`,
      );
    }
    if (rules.email && !EMAIL_RE.test(value)) {
      errors.push(rules.emailMessage ?? globalMessage ?? "Enter a valid email address");
    }
    if (rules.url && !isValidUrl(value)) {
      errors.push(rules.urlMessage ?? globalMessage ?? "Enter a valid URL");
    }
    if (rules.phone && !isValidPhone(value)) {
      errors.push(rules.phoneMessage ?? globalMessage ?? "Enter a valid phone number");
    }
    if (rules.pattern !== undefined) {
      try {
        const stateless =
          typeof rules.pattern === "string"
            ? new RegExp(rules.pattern)
            : new RegExp(rules.pattern.source, rules.pattern.flags.replace(/[gy]/g, ""));
        if (!stateless.test(value)) {
          errors.push(rules.patternMessage ?? globalMessage ?? "Invalid format");
        }
      } catch {
        errors.push(rules.patternMessage ?? globalMessage ?? "Invalid format");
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
      errors.push(globalMessage ?? "Enter a valid number");
    } else {
      if (rules.min !== undefined && num < rules.min) {
        errors.push(rules.minMessage ?? globalMessage ?? `Must be at least ${rules.min}`);
      }
      if (rules.max !== undefined && num > rules.max) {
        errors.push(rules.maxMessage ?? globalMessage ?? `Must be at most ${rules.max}`);
      }
    }
  }

  if ("compareTo" in rules && rules.compareTo !== undefined) {
    if (!areEqualValues(value, rules.compareTo)) {
      errors.push(rules.compareToMessage ?? globalMessage ?? "Values do not match");
    }
  }

  if (rules.custom) {
    try {
      const result = rules.custom(value);
      if (result === false) {
        errors.push(rules.customMessage ?? globalMessage ?? "Invalid value");
      } else if (typeof result === "string" && result.trim().length > 0) {
        errors.push(result);
      }
    } catch {
      errors.push(rules.customMessage ?? globalMessage ?? "Invalid value");
    }
  }

  if (errors.length === 0) return null;
  if (textOverride?.trim()) return textOverride;
  return Array.from(new Set(errors)).join(messageSeparator);
}

export function DataAnnotationValidator({
  value,
  rules,
  messageSeparator = " and ",
  text,
  validateOnChange,
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: DataAnnotationValidatorProps) {
  const error = evaluateRules(value, rules, messageSeparator, text);
  const { shouldDisplay } = useFormValidator({
    validate: () => error === null,
    getMessage: () => error,
    validateOnChange,
    visible,
  });

  if (!shouldDisplay || error === null) return null;

  return (
    <ValidatorMessage
      message={error}
      popup={popup}
      popupPosition={popupPosition}
      className={className}
      style={style}
      {...rest}
    />
  );
}
