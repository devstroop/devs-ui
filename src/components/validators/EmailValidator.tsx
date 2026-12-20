import type { HTMLAttributes } from "react";
import { RegexValidator } from "./RegexValidator.js";

export interface EmailValidatorProps extends HTMLAttributes<HTMLSpanElement> {
  value: string;
  validateOnChange?: boolean;
  text?: string;
  visible?: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EmailValidator({
  value,
  validateOnChange,
  text = "Enter a valid email address",
  visible,
  ...rest
}: EmailValidatorProps) {
  return (
    <RegexValidator
      value={value}
      pattern={EMAIL_RE}
      validateOnChange={validateOnChange}
      text={text}
      visible={visible}
      {...rest}
    />
  );
}
