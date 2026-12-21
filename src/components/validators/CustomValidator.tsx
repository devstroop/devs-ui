import type { HTMLAttributes } from "react";
import {
  useFormValidator,
  ValidatorMessage,
  type ValidatorBaseProps,
} from "./ValidatorBase.js";

export interface CustomValidatorProps
  extends HTMLAttributes<HTMLSpanElement>,
    ValidatorBaseProps {
  validate: () => boolean;
  text?: string;
}

function runValidate(fn: () => boolean): boolean {
  try {
    return Boolean(fn());
  } catch {
    return false;
  }
}

export function CustomValidator({
  validate,
  validateOnChange,
  text = "Invalid value",
  visible = true,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: CustomValidatorProps) {
  const valid = runValidate(validate);
  const { shouldDisplay } = useFormValidator({
    validate: () => valid,
    getMessage: () => text,
    validateOnChange,
    visible,
  });

  if (!shouldDisplay || valid) return null;

  return (
    <ValidatorMessage
      message={text}
      popup={popup}
      popupPosition={popupPosition}
      className={className}
      style={style}
      {...rest}
    />
  );
}
