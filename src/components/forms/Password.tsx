import { useState, type InputHTMLAttributes } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface PasswordProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  value?: string;
  allowReveal?: boolean;
  invalid?: boolean;
  onChange?: (value: string) => void;
}

export function Password({
  value,
  allowReveal = true,
  invalid = false,
  disabled = false,
  onChange,
  className = "",
  style,
  ...rest
}: PasswordProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="ui-password">
      <input
        type={visible ? "text" : "password"}
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange?.(e.target.value)}
        className={`ui-input ${allowReveal ? "ui-password__input--reveal" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      />
      {allowReveal ? (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="ui-password__toggle"
        >
          {visible ? <Icon name="visibility_off" size={15} /> : <Icon name="visibility" size={15} />}
        </button>
      ) : null}
    </div>
  );
}
