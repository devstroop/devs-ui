import { useEffect, useId, useRef, type HTMLAttributes } from "react";
import { useTemplateForm } from "./formContext.js";

export type ValidatorPopupPosition = "top" | "bottom" | "left" | "right";

export interface ValidatorBaseProps {
  validateOnChange?: boolean;
  /** When `false`, skips both validation (unregisters from `TemplateForm`) and rendering. Defaults to `true`. */
  visible?: boolean;
  /** Render the validation message as a floating callout popup anchored to its positioned parent (e.g. `FormField`). */
  popup?: boolean;
  /** Placement of the popup callout when `popup` is `true`. Defaults to `"bottom"`. */
  popupPosition?: ValidatorPopupPosition;
}

export interface UseFormValidatorOptions {
  validate: () => boolean;
  getMessage: () => string | null;
  validateOnChange?: boolean;
  visible?: boolean;
}

export function useFormValidator({
  validate,
  getMessage,
  validateOnChange,
  visible = true,
}: UseFormValidatorOptions): { shouldDisplay: boolean } {
  const id = useId();
  const form = useTemplateForm();
  const latestRef = useRef({ validate, getMessage });

  useEffect(() => {
    latestRef.current = { validate, getMessage };
  }, [validate, getMessage]);

  useEffect(() => {
    if (!form || !visible) return;
    const unregister = form.registerValidator(id, {
      validate: () => latestRef.current.validate(),
      getMessage: () => latestRef.current.getMessage(),
    });
    return typeof unregister === "function" ? unregister : undefined;
  }, [form, id, visible]);

  const live = validateOnChange ?? Boolean(form?.validateOnChange);
  const shouldDisplay = visible && (Boolean(form?.submitted) || live || !form);

  return { shouldDisplay };
}

export function toComparableNumber(val: unknown): number {
  if (val instanceof Date) return val.getTime();
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed === "") return Number.NaN;
    const num = Number(trimmed);
    if (!Number.isNaN(num)) return num;
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) return parsedDate;
  }
  return Number.NaN;
}

export interface ValidatorMessageProps extends HTMLAttributes<HTMLSpanElement> {
  message: string;
  popup?: boolean;
  popupPosition?: ValidatorPopupPosition;
}

export function ValidatorMessage({
  message,
  popup = false,
  popupPosition = "bottom",
  className = "",
  style,
  ...rest
}: ValidatorMessageProps) {
  const classes = [
    "dx-validator",
    popup ? "dx-validator--popup" : "",
    popup ? `dx-validator--popup-${popupPosition}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span role="alert" className={classes} style={style} {...rest}>
      {message}
    </span>
  );
}
