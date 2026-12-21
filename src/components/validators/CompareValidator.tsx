import { useEffect, useId, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export type CompareOperator =
  | "equal"
  | "notEqual"
  | "greaterThan"
  | "greaterThanOrEqual"
  | "lessThan"
  | "lessThanOrEqual";

export interface CompareValidatorProps<T = string | number> extends HTMLAttributes<HTMLSpanElement> {
  value: T;
  compareTo: T;
  /** Comparison operator. `equal`/`notEqual` use strict equality (`===`/`!==`); ordering operators compare numeric/date values. */
  operator?: CompareOperator;
  validateOnChange?: boolean;
  text?: string;
  visible?: boolean;
}

function toComparableNumber(val: unknown): number {
  if (val instanceof Date) return val.getTime();
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed === "") return Number.NaN;
    const num = Number(trimmed);
    if (!Number.isNaN(num)) return num;
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) return parsedDate;
  }
  return Number.NaN;
}

function compareValues<T>(a: T, b: T, op: CompareOperator): boolean {
  switch (op) {
    case "equal":
      return a === b;
    case "notEqual":
      return a !== b;
    case "greaterThan": {
      const na = toComparableNumber(a);
      const nb = toComparableNumber(b);
      return !Number.isNaN(na) && !Number.isNaN(nb) && na > nb;
    }
    case "greaterThanOrEqual": {
      const na = toComparableNumber(a);
      const nb = toComparableNumber(b);
      return !Number.isNaN(na) && !Number.isNaN(nb) && na >= nb;
    }
    case "lessThan": {
      const na = toComparableNumber(a);
      const nb = toComparableNumber(b);
      return !Number.isNaN(na) && !Number.isNaN(nb) && na < nb;
    }
    case "lessThanOrEqual": {
      const na = toComparableNumber(a);
      const nb = toComparableNumber(b);
      return !Number.isNaN(na) && !Number.isNaN(nb) && na <= nb;
    }
    default:
      return false;
  }
}

export function CompareValidator<T = string | number>({
  value,
  compareTo,
  operator = "equal",
  validateOnChange,
  text = "Values do not match",
  visible,
  className = "",
  style,
  ...rest
}: CompareValidatorProps<T>) {
  const id = useId();
  const form = useTemplateForm();
  const valid = compareValues(value, compareTo, operator);

  useEffect(() => {
    if (!form) return;
    const unregister = form.registerValidator(
      id,
      () => compareValues(value, compareTo, operator),
      () => (compareValues(value, compareTo, operator) ? null : text),
    );
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, value, compareTo, operator, text]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const show = visible ?? (Boolean(form?.submitted) || live);
  if (!show || valid) return null;

  return (
    <span role="alert" className={`ui-validator ${className}`.trim()} style={style} {...rest}>
      {text}
    </span>
  );
}
