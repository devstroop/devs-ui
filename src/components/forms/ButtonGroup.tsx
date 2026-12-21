import { useMemo, type HTMLAttributes, type ReactNode } from "react";
import type { UiSeverity, UiShade, UiSize, UiVariant } from "../../types.js";
import { ButtonGroupContext, useButtonGroup, type ButtonGroupContextValue } from "./ButtonGroupContext.js";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Layout direction of grouped buttons. Default is "horizontal". */
  orientation?: "horizontal" | "vertical";
  /** Cascaded design variant for child buttons that do not specify their own. */
  variant?: UiVariant;
  /** Cascaded semantic color style for child buttons that do not specify their own. */
  severity?: UiSeverity;
  /** Cascaded color shade for child buttons that do not specify their own. */
  shade?: UiShade;
  /** Cascaded size tier for child buttons that do not specify their own. */
  size?: UiSize;
  /** Disables all child buttons in the group. */
  disabled?: boolean;
  /** Makes the group fill 100% width with equal-width buttons. */
  stretch?: boolean;
  children: ReactNode;
}

export function ButtonGroup({
  orientation = "horizontal",
  variant,
  severity,
  shade,
  size,
  disabled,
  stretch = false,
  className = "",
  style,
  children,
  ...rest
}: ButtonGroupProps) {
  const parent = useButtonGroup();
  const effectiveDisabled = disabled ?? parent?.disabled ?? false;
  const ctx = useMemo<ButtonGroupContextValue>(
    () => ({ variant, severity, shade, size, disabled: effectiveDisabled }),
    [variant, severity, shade, size, effectiveDisabled],
  );

  const classes = [
    "ui-button-group",
    `ui-button-group--${orientation}`,
    stretch ? "ui-button-group--stretch" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <ButtonGroupContext.Provider value={ctx}>
      <div role="group" className={classes} style={style} {...rest}>
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}
