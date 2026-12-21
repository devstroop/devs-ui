import { forwardRef, useRef, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { Label } from "./Label.js";

export type FormFieldVariant = "outlined" | "filled" | "flat";

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  textTemplate?: ReactNode;
  htmlFor?: string;
  required?: boolean;
  disabled?: boolean;
  visible?: boolean;
  focusOnClick?: boolean;
  variant?: FormFieldVariant;
  allowFloatingLabel?: boolean;
  hasValue?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
  children: ReactNode;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  {
    label,
    textTemplate,
    htmlFor,
    required = false,
    disabled = false,
    visible = true,
    focusOnClick = false,
    variant = "outlined",
    allowFloatingLabel = false,
    hasValue = false,
    helperText,
    error,
    start,
    end,
    onClick,
    className = "",
    style,
    children,
    ...rest
  },
  ref,
) {
  const inputWrapRef = useRef<HTMLDivElement>(null);
  const labelNode = textTemplate ?? label;

  if (!visible) return null;

  const classes = [
    "ui-form-field",
    `ui-form-field--${variant}`,
    allowFloatingLabel ? "ui-form-field--floating" : "",
    hasValue ? "ui-form-field--has-value" : "",
    error ? "ui-form-field--error" : "",
    disabled ? "ui-form-field--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (focusOnClick && !disabled && inputWrapRef.current) {
      const target = e.target as HTMLElement | null;
      if (!target || !target.closest("input, textarea, select, button, [tabindex]")) {
        const focusable = inputWrapRef.current.querySelector<HTMLElement>(
          "input:not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex='-1'])",
        );
        focusable?.focus();
      }
    }
    onClick?.(e);
  };

  return (
    <div
      ref={ref}
      className={classes}
      style={style}
      aria-disabled={disabled || undefined}
      onClick={handleClick}
      {...rest}
    >
      {labelNode && !allowFloatingLabel ? (
        <Label htmlFor={htmlFor} required={required}>
          {labelNode}
        </Label>
      ) : null}
      <div className="ui-form-field__control">
        {start ? <span className="ui-form-field__affix">{start}</span> : null}
        <div ref={inputWrapRef} className="ui-form-field__input">
          {children}
          {labelNode && allowFloatingLabel ? (
            <Label htmlFor={htmlFor} required={required} className="ui-form-field__floating-label">
              {labelNode}
            </Label>
          ) : null}
        </div>
        {end ? <span className="ui-form-field__affix">{end}</span> : null}
      </div>
      {error ? (
        <span role="alert" className="ui-form-field__error">
          {error}
        </span>
      ) : helperText ? (
        <span className="ui-form-field__helper">{helperText}</span>
      ) : null}
    </div>
  );
});

FormField.displayName = "FormField";
