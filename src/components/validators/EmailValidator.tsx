import type { HTMLAttributes } from "react";
import { RegexValidator } from "./RegexValidator.js";
import type { ValidatorBaseProps } from "./ValidatorBase.js";

export interface EmailValidatorProps
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  value: string | null | undefined;
  text?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EmailValidator({
  value,
  validateOnChange,
  text = "Enter a valid email address",
  visible = true,
  popup = false,
  popupPosition = "bottom",
  ...rest
}: EmailValidatorProps) {
  return (
    <RegexValidator
      value={value}
      pattern={EMAIL_RE}
      validateOnChange={validateOnChange}
      text={text}
      visible={visible}
      popup={popup}
      popupPosition={popupPosition}
      {...rest}
    />
  );
}
