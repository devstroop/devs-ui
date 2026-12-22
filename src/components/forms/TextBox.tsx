import {
  forwardRef,
  useEffect,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export type TextBoxSize = "xs" | "sm" | "md" | "lg";

export interface TextBoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> {
  value?: string;
  mono?: boolean;
  invalid?: boolean;
  visible?: boolean;
  size?: TextBoxSize;
  leadingIcon?: string | ReactNode;
  trailing?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  trim?: boolean;
  immediate?: boolean;
  onClear?: () => void;
  onChange?: (value: string) => void;
}

export const TextBox = forwardRef<HTMLInputElement, TextBoxProps>(function TextBox(
  {
    value,
    mono = false,
    invalid = false,
    visible = true,
    size = "lg",
    leadingIcon,
    trailing,
    clearable = false,
    clearLabel = "Clear",
    trim = false,
    immediate = true,
    onClear,
    onChange,
    onKeyDown,
    onBlur,
    disabled,
    readOnly,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const [draft, setDraft] = useState(value ?? "");

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  if (!visible) return null;

  const displayed = immediate ? value : draft;
  const sizeClass =
    size === "xs"
      ? "dx-input--xs"
      : size === "sm"
        ? "dx-input--sm"
        : size === "md"
          ? "dx-input--md"
          : "";
  const hasChrome = Boolean(leadingIcon || trailing || clearable);

  const commit = (raw: string) => {
    const next = trim ? raw.trim() : raw;
    setDraft(next);
    if (next !== value) {
      onChange?.(next);
    }
  };

  const handleClear = () => {
    if (disabled || readOnly) return;
    setDraft("");
    onChange?.("");
    onClear?.();
  };

  const handleChange = (next: string) => {
    if (readOnly) return;
    setDraft(next);
    if (immediate) {
      onChange?.(next);
    }
  };

  const handleBlur: TextBoxProps["onBlur"] = (e) => {
    if (!readOnly && !disabled) {
      if (!immediate) {
        commit(draft);
      } else if (trim && typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed !== value) {
          setDraft(trimmed);
          onChange?.(trimmed);
        }
      }
    }
    onBlur?.(e);
  };

  const handleKeyDown: TextBoxProps["onKeyDown"] = (e) => {
    if (clearable && !disabled && !readOnly && e.key === "Escape" && displayed) {
      e.preventDefault();
      handleClear();
    } else if (!immediate && !disabled && !readOnly && e.key === "Enter") {
      commit(draft);
    }
    onKeyDown?.(e);
  };

  if (!hasChrome) {
    return (
      <input
        ref={ref}
        type="text"
        value={displayed}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={`dx-input ${sizeClass} ${mono ? "dx-input--mono" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      />
    );
  }

  const boxSizeClass =
    size === "xs"
      ? "dx-input-box--xs"
      : size === "sm"
        ? "dx-input-box--sm"
        : size === "md"
          ? "dx-input-box--md"
          : "";

  return (
    <div
      className={[
        "dx-input-box",
        boxSizeClass,
        mono ? "dx-input-box--mono" : "",
        invalid ? "dx-input-box--invalid" : "",
        disabled ? "dx-input-box--disabled" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {leadingIcon ? (
        <span className="dx-input-box__leading" aria-hidden="true">
          {renderIcon(leadingIcon, { size: size === "xs" ? 13 : size === "sm" ? 15 : 16 })}
        </span>
      ) : null}
      <input
        ref={ref}
        type="text"
        value={displayed}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="dx-input-box__input"
        {...rest}
      />
      {clearable && displayed && !disabled && !readOnly ? (
        <button
          type="button"
          className="dx-input-box__clear"
          onClick={handleClear}
          aria-label={clearLabel}
          title={clearLabel}
        >
          <Icon name="close" size={size === "xs" ? 12 : 14} />
        </button>
      ) : null}
      {trailing ? <span className="dx-input-box__trailing">{trailing}</span> : null}
    </div>
  );
});

TextBox.displayName = "TextBox";
