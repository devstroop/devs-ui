import type { HTMLAttributes } from "react";
import {
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export interface RegexValidatorProps
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  value: string | null | undefined;
  pattern: string | RegExp;
  /** When `true`, anchors the pattern as `^(?:pattern)$` to require a full-string match (matching .NET `RegularExpressionAttribute`). Defaults to `false`. */
  fullMatch?: boolean;
  text?: string;
}

function matchesPattern(
  value: string | null | undefined,
  pattern: string | RegExp,
  fullMatch = false,
): boolean {
  if (value == null || value === "") return true;
  try {
    const rawSource = typeof pattern === "string" ? pattern : pattern.source;
    const flags =
      typeof pattern === "string"
        ? ""
        : pattern.flags.replace(fullMatch ? /[gym]/g : /[gy]/g, "");
    const source = fullMatch ? `^(?:${rawSource})$` : rawSource;
    const re = new RegExp(source, flags);
    return re.test(value);
  } catch {
    return false;
  }
}

export function RegexValidator({
  value,
  pattern,
  fullMatch = false,
  validateOnChange,
  text = "Invalid format",
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: RegexValidatorProps) {
  const valid = matchesPattern(value, pattern, fullMatch);
  const { shouldDisplay } = useFormValidator({
    validate: () => matchesPattern(value, pattern, fullMatch),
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
