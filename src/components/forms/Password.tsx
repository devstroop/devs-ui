import { forwardRef, useEffect, useState, type InputHTMLAttributes } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type PasswordSize = "xs" | "sm" | "md" | "lg";

export interface PasswordProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "size"> {
  value?: string;
  allowReveal?: boolean;
  invalid?: boolean;
  visible?: boolean;
  size?: PasswordSize;
  immediate?: boolean;
  showAriaLabel?: string;
  hideAriaLabel?: string;
  onChange?: (value: string) => void;
}

export const Password = forwardRef<HTMLInputElement, PasswordProps>(function Password(
  {
    value,
    allowReveal = true,
    invalid = false,
    visible = true,
    disabled = false,
    readOnly = false,
    size = "lg",
    immediate = true,
    autoComplete = "new-password",
    showAriaLabel = "Show password",
    hideAriaLabel = "Hide password",
    onChange,
    onBlur,
    onKeyDown,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const [revealed, setRevealed] = useState(false);
  const [draft, setDraft] = useState(value ?? "");

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  if (!visible) return null;

  const displayed = immediate ? value : draft;
  const sizeClass =
    size === "xs"
      ? "ui-input--xs"
      : size === "sm"
        ? "ui-input--sm"
        : size === "md"
          ? "ui-input--md"
          : "";

  return (
    <div className="ui-password">
      <input
        ref={ref}
        type={revealed ? "text" : "password"}
        value={displayed}
        disabled={disabled}
        readOnly={readOnly}
        autoComplete={autoComplete}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          if (readOnly) return;
          const next = e.target.value;
          setDraft(next);
          if (immediate) onChange?.(next);
        }}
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
        className={`ui-input ${sizeClass} ${allowReveal ? "ui-password__input--reveal" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      />
      {allowReveal ? (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={revealed}
          onClick={() => setRevealed((v) => !v)}
          aria-label={revealed ? hideAriaLabel : showAriaLabel}
          className="ui-password__toggle"
        >
          {revealed ? (
            <Icon name="visibility_off" size={size === "xs" ? 13 : 15} />
          ) : (
            <Icon name="visibility" size={size === "xs" ? 13 : 15} />
          )}
        </button>
      ) : null}
    </div>
  );
});

Password.displayName = "Password";
