import { forwardRef, useEffect, useState, type InputHTMLAttributes } from "react";

export type MaskSize = "xs" | "sm" | "md" | "lg";

export interface MaskProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> {
  /** Pattern where '9' = digit, 'a' = letter, '*' = alphanumeric, other chars are literals. */
  mask: string;
  value?: string;
  invalid?: boolean;
  visible?: boolean;
  size?: MaskSize;
  /** Regex pattern of characters to strip from raw input before applying mask (default `[^a-zA-Z0-9]`). */
  pattern?: string;
  /** Regex pattern that each candidate character must match to be accepted. Takes precedence over `pattern`. */
  characterPattern?: string;
  immediate?: boolean;
  onChange?: (value: string) => void;
}

function stripChars(raw: string, pattern?: string, characterPattern?: string): string {
  if (characterPattern) {
    try {
      const charRe = new RegExp(characterPattern);
      return Array.from(raw)
        .filter((ch) => charRe.test(ch))
        .join("");
    } catch {
      // Fall through to default stripping on invalid regex
    }
  }
  if (pattern) {
    try {
      return raw.replace(new RegExp(pattern, "g"), "");
    } catch {
      return raw.replace(/[^a-zA-Z0-9]/g, "");
    }
  }
  return raw.replace(/[^a-zA-Z0-9]/g, "");
}

function applyMask(raw: string, mask: string, pattern?: string, characterPattern?: string): string {
  const chars = stripChars(raw, pattern, characterPattern);
  let ci = 0;
  let out = "";
  for (let mi = 0; mi < mask.length && ci < chars.length; mi += 1) {
    const m = mask[mi];
    if (m === "9" || m === "a" || m === "*") {
      while (ci < chars.length) {
        const ch = chars[ci];
        ci += 1;
        const ok =
          (m === "9" && /\d/.test(ch)) ||
          (m === "a" && /[a-zA-Z]/.test(ch)) ||
          (m === "*" && /[a-zA-Z0-9]/.test(ch));
        if (ok) {
          out += ch;
          break;
        }
      }
    } else {
      out += m;
    }
  }
  return out;
}

export const Mask = forwardRef<HTMLInputElement, MaskProps>(function Mask(
  {
    mask,
    value = "",
    invalid = false,
    visible = true,
    size = "lg",
    pattern,
    characterPattern,
    immediate = true,
    disabled,
    readOnly,
    onChange,
    onBlur,
    onKeyDown,
    placeholder,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  if (!visible) return null;

  const current = immediate ? value : draft;

  const handleChange = (raw: string) => {
    if (readOnly) return;
    let next = applyMask(raw, mask, pattern, characterPattern);
    if (raw.length < current.length && next === current) {
      let diffIdx = 0;
      while (diffIdx < raw.length && raw[diffIdx] === current[diffIdx]) diffIdx += 1;
      const charIdx = stripChars(raw.slice(0, diffIdx), pattern, characterPattern).length;
      const stripped = stripChars(raw, pattern, characterPattern);
      const removeIdx = charIdx > 0 ? charIdx - 1 : 0;
      next = applyMask(
        stripped.slice(0, removeIdx) + stripped.slice(removeIdx + 1),
        mask,
        pattern,
        characterPattern,
      );
    }
    setDraft(next);
    if (immediate) onChange?.(next);
  };

  const sizeClass =
    size === "xs"
      ? "dx-input--xs"
      : size === "sm"
        ? "dx-input--sm"
        : size === "md"
          ? "dx-input--md"
          : "";

  return (
    <input
      ref={ref}
      type="text"
      value={current}
      disabled={disabled}
      readOnly={readOnly}
      placeholder={placeholder ?? mask.replace(/[9a*]/g, "_")}
      aria-invalid={invalid || undefined}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={(e) => {
        if (!immediate && !readOnly && !disabled && draft !== value) {
          onChange?.(draft);
        }
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (!immediate && !readOnly && !disabled && e.key === "Enter" && draft !== value) {
          onChange?.(draft);
        }
        onKeyDown?.(e);
      }}
      className={`dx-input dx-input--mono ${sizeClass} ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
});

Mask.displayName = "Mask";
