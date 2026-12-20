import { Children, isValidElement, type ButtonHTMLAttributes, type ReactNode } from "react";
import { renderIcon } from "../fundamentals/Icon.js";

export type ButtonVariant = "default" | "primary" | "danger" | "outlined" | "flat";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  iconOnly?: boolean;
  isBusy?: boolean;
  busyText?: string;
  /** Leading Material Symbols name or custom ReactNode. */
  icon?: string | ReactNode;
  /** Trailing Material Symbols name or custom ReactNode. */
  endIcon?: string | ReactNode;
}

function hasVisibleChildren(children: ReactNode): boolean {
  return Children.toArray(children).some(
    (child) =>
      child !== null &&
      child !== undefined &&
      typeof child !== "boolean" &&
      (typeof child !== "string" || child.trim() !== ""),
  );
}

export function Button({
  type = "button",
  variant = "default",
  size = "md",
  iconOnly = false,
  isBusy = false,
  busyText,
  disabled,
  icon,
  endIcon,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  const variantCls = variant !== "default" ? `ui-btn--${variant}` : "";
  const sizeCls = size === "sm" ? "ui-btn--sm" : "";

  const childArray = Children.toArray(children);
  const singleElementOnly =
    !icon &&
    !endIcon &&
    childArray.length === 1 &&
    isValidElement(childArray[0]) &&
    Boolean(rest["aria-label"]);

  const isIconOnly =
    iconOnly ||
    ((Boolean(icon) || Boolean(endIcon)) && !hasVisibleChildren(children)) ||
    singleElementOnly;

  const iconCls = isIconOnly ? "ui-btn--icon" : "";
  const busyCls = isBusy ? "ui-btn--busy" : "";
  const iconSize = size === "sm" ? 16 : 18;

  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`ui-btn ${variantCls} ${sizeCls} ${iconCls} ${busyCls} ${className}`.trim()}
      {...rest}
    >
      {isBusy ? (
        <span className="ui-btn__spinner ui-spinner" aria-hidden="true" />
      ) : (
        renderIcon(icon, { size: iconSize })
      )}
      {isBusy && busyText !== undefined ? busyText : children}
      {!isBusy ? renderIcon(endIcon, { size: iconSize }) : null}
    </button>
  );
}
