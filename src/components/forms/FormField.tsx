import type { HTMLAttributes, ReactNode } from "react";
import { Label } from "./Label.js";

export type FormFieldVariant = "outlined" | "filled" | "flat";

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  variant?: FormFieldVariant;
  allowFloatingLabel?: boolean;
  hasValue?: boolean;
  helperText?: ReactNode;
  error?: ReactNode;
  start?: ReactNode;
  end?: ReactNode;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required = false,
  variant = "outlined",
  allowFloatingLabel = false,
  hasValue = false,
  helperText,
  error,
  start,
  end,
  className = "",
  style,
  children,
  ...rest
}: FormFieldProps) {
  const classes = [
    "ui-form-field",
    `ui-form-field--${variant}`,
    allowFloatingLabel ? "ui-form-field--floating" : "",
    hasValue ? "ui-form-field--has-value" : "",
    error ? "ui-form-field--error" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} style={style} {...rest}>
      {label && !allowFloatingLabel ? (
        <Label htmlFor={htmlFor} required={required}>
          {label}
        </Label>
      ) : null}
      <div className="ui-form-field__control">
        {start ? <span className="ui-form-field__affix">{start}</span> : null}
        <div className="ui-form-field__input">
          {children}
          {label && allowFloatingLabel ? (
            <Label htmlFor={htmlFor} required={required} className="ui-form-field__floating-label">
              {label}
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
}
