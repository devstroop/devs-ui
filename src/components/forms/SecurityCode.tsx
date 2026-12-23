import { forwardRef, useRef, type HTMLAttributes } from "react";

export interface SecurityCodeProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string;
  count?: number;
  type?: "numeric" | "alphanumeric" | "password";
  gap?: number | string;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  ariaLabel?: string;
  inputAriaLabelFormat?: (index: number, count: number) => string;
  onChange: (value: string) => void;
}

export const SecurityCode = forwardRef<HTMLInputElement, SecurityCodeProps>(function SecurityCode(
  {
    value,
    count = 6,
    type = "numeric",
    gap,
    disabled = false,
    readOnly = false,
    visible = true,
    ariaLabel = "Security code",
    inputAriaLabelFormat,
    onChange,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length: count }, (_, i) => {
    const ch = value[i] ?? "";
    return ch === " " ? "" : ch;
  });

  if (!visible) return null;

  const emit = (slots: string[]) => {
    onChange(slots.map((c) => c || " ").join("").trimEnd());
  };

  const updateAt = (index: number, raw: string) => {
    if (readOnly || disabled) return;
    const clean =
      type === "numeric"
        ? raw.replace(/\D/g, "")
        : raw.replace(/[^a-zA-Z0-9]/g, "");
    const next = [...chars];
    if (clean.length > 1) {
      for (let i = 0; i < clean.length && index + i < count; i += 1) {
        next[index + i] = clean[i];
      }
      emit(next);
      const target = Math.min(count - 1, index + clean.length);
      refs.current[target]?.focus();
      return;
    }
    next[index] = clean;
    emit(next);
    if (clean && index + 1 < count) {
      refs.current[index + 1]?.focus();
    }
  };

  const resolvedGap = typeof gap === "number" ? `${gap}px` : gap;

  return (
    <div
      role="group"
      aria-label={rest["aria-label"] ?? ariaLabel}
      className={`dx-security-code ${className}`.trim()}
      style={{ ...(resolvedGap ? { gap: resolvedGap } : undefined), ...style }}
      {...rest}
    >
      {chars.map((ch, idx) => (
        <input
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
            if (idx === 0) {
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }
          }}
          type={type === "password" ? "password" : "text"}
          inputMode={type === "numeric" ? "numeric" : "text"}
          maxLength={1}
          value={ch}
          disabled={disabled}
          readOnly={readOnly}
          aria-label={
            inputAriaLabelFormat ? inputAriaLabelFormat(idx, count) : `Code character ${idx + 1}`
          }
          onChange={(e) => updateAt(idx, e.target.value)}
          onPaste={(e) => {
            if (readOnly || disabled) return;
            const pasted = e.clipboardData.getData("text");
            if (pasted) {
              e.preventDefault();
              updateAt(idx, pasted);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !ch && idx > 0 && !readOnly && !disabled) {
              refs.current[idx - 1]?.focus();
            } else if (e.key === "ArrowLeft" && idx > 0) {
              e.preventDefault();
              refs.current[idx - 1]?.focus();
            } else if (e.key === "ArrowRight" && idx + 1 < count) {
              e.preventDefault();
              refs.current[idx + 1]?.focus();
            }
          }}
          className="dx-input dx-input--mono dx-security-code__cell"
        />
      ))}
    </div>
  );
});

SecurityCode.displayName = "SecurityCode";
