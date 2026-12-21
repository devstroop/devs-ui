import type { HTMLAttributes } from "react";
import {
  toComparableNumber,
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export type CompareOperator =
  | "equal"
  | "notEqual"
  | "greaterThan"
  | "greaterThanOrEqual"
  | "lessThan"
  | "lessThanOrEqual";

export interface CompareValidatorProps<T = string | number | Date>
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  value: T;
  compareTo: T;
  /** Comparison operator. `equal`/`notEqual` compare `Date` timestamps or strict equality; ordering operators compare numeric/date values with ordinal string fallback. */
  operator?: CompareOperator;
  text?: string;
}

function areEqual(a: unknown, b: unknown): boolean {
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }
  return a === b;
}

function compareOrdering(a: unknown, b: unknown): number | null {
  const na = toComparableNumber(a);
  const nb = toComparableNumber(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) {
    return na < nb ? -1 : na > nb ? 1 : 0;
  }
  if (typeof a === "string" && typeof b === "string") {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  return null;
}

function compareValues<T>(a: T, b: T, op: CompareOperator): boolean {
  switch (op) {
    case "equal":
      return areEqual(a, b);
    case "notEqual":
      return !areEqual(a, b);
    case "greaterThan": {
      const cmp = compareOrdering(a, b);
      return cmp !== null && cmp > 0;
    }
    case "greaterThanOrEqual": {
      const cmp = compareOrdering(a, b);
      return cmp !== null && cmp >= 0;
    }
    case "lessThan": {
      const cmp = compareOrdering(a, b);
      return cmp !== null && cmp < 0;
    }
    case "lessThanOrEqual": {
      const cmp = compareOrdering(a, b);
      return cmp !== null && cmp <= 0;
    }
    default:
      return false;
  }
}

export function CompareValidator<T = string | number | Date>({
  value,
  compareTo,
  operator = "equal",
  validateOnChange,
  text = "Values do not match",
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: CompareValidatorProps<T>) {
  const valid = compareValues(value, compareTo, operator);
  const { shouldDisplay } = useFormValidator({
    validate: () => compareValues(value, compareTo, operator),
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
