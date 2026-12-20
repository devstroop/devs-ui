import { useRef, type HTMLAttributes } from "react";

export interface SecurityCodeProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string;
  count?: number;
  type?: "numeric" | "alphanumeric";
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function SecurityCode({
  value,
  count = 6,
  type = "numeric",
  disabled = false,
  onChange,
  className = "",
  style,
  ...rest
}: SecurityCodeProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length: count }, (_, i) => {
    const ch = value[i] ?? "";
    return ch === " " ? "" : ch;
  });

  const emit = (slots: string[]) => {
    onChange(slots.map((c) => c || " ").join("").trimEnd());
  };

  const updateAt = (index: number, raw: string) => {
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

  return (
    <div className={`ui-security-code ${className}`.trim()} style={style} {...rest}>
      {chars.map((ch, idx) => (
        <input
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          type="text"
          inputMode={type === "numeric" ? "numeric" : "text"}
          maxLength={1}
          value={ch}
          disabled={disabled}
          aria-label={`Code character ${idx + 1}`}
          onChange={(e) => updateAt(idx, e.target.value)}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text");
            if (pasted) {
              e.preventDefault();
              updateAt(idx, pasted);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !ch && idx > 0) {
              refs.current[idx - 1]?.focus();
            } else if (e.key === "ArrowLeft" && idx > 0) {
              e.preventDefault();
              refs.current[idx - 1]?.focus();
            } else if (e.key === "ArrowRight" && idx + 1 < count) {
              e.preventDefault();
              refs.current[idx + 1]?.focus();
            }
          }}
          className="ui-input ui-input--mono ui-security-code__cell"
        />
      ))}
    </div>
  );
}
