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
  const { shouldDisplay } = useFormValidator({
    validate: () => runValidate(validate),
    getMessage: () => text,
    validateOnChange,
    visible,
  });

  if (!shouldDisplay || runValidate(validate)) return null;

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
