import type { InputHTMLAttributes, ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface TextBoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> {
  value?: string;
  mono?: boolean;
  invalid?: boolean;
  size?: "sm" | "md" | "lg";
  leadingIcon?: string | ReactNode;
  trailing?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  onClear?: () => void;
  onChange?: (value: string) => void;
}

export function TextBox({
  value,
  mono = false,
  invalid = false,
  size = "lg",
  leadingIcon,
  trailing,
  clearable = false,
  clearLabel = "Clear",
  onClear,
  onChange,
  onKeyDown,
  disabled,
  readOnly,
  className = "",
  style,
  ...rest
}: TextBoxProps) {
  const sizeClass = size === "sm" ? "ui-input--sm" : size === "md" ? "ui-input--md" : "";
  const hasChrome = Boolean(leadingIcon || trailing || clearable);

  const handleClear = () => {
    if (disabled || readOnly) return;
    onChange?.("");
    onClear?.();
  };

  const handleKeyDown: TextBoxProps["onKeyDown"] = (e) => {
    if (clearable && !disabled && !readOnly && e.key === "Escape" && value) {
      e.preventDefault();
      handleClear();
    }
    onKeyDown?.(e);
  };

  if (!hasChrome) {
    return (
      <input
        type="text"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={onKeyDown}
        className={`ui-input ${sizeClass} ${mono ? "ui-input--mono" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      />
    );
  }

  const boxSizeClass =
    size === "sm" ? "ui-input-box--sm" : size === "md" ? "ui-input-box--md" : "";

  return (
    <div
      className={[
        "ui-input-box",
        boxSizeClass,
        mono ? "ui-input-box--mono" : "",
        invalid ? "ui-input-box--invalid" : "",
        disabled ? "ui-input-box--disabled" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {leadingIcon ? (
        <span className="ui-input-box__leading" aria-hidden="true">
          {renderIcon(leadingIcon, { size: size === "sm" ? 15 : 16 })}
        </span>
      ) : null}
      <input
        type="text"
        value={value}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={handleKeyDown}
        className="ui-input-box__input"
        {...rest}
      />
      {clearable && value && !disabled && !readOnly ? (
        <button
          type="button"
          className="ui-input-box__clear"
          onClick={handleClear}
          aria-label={clearLabel}
          title={clearLabel}
        >
          <Icon name="close" size={size === "xs" ? 12 : 14} />
        </button>
      ) : null}
      {trailing ? <span className="ui-input-box__trailing">{trailing}</span> : null}
    </div>
  );
});

TextBox.displayName = "TextBox";
