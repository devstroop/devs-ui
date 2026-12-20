import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ToggleButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  pressed: boolean;
  onPressedChange?: (pressed: boolean) => void;
  size?: "md" | "sm";
  variant?: "default" | "primary";
  iconOnly?: boolean;
  children: ReactNode;
}

export function ToggleButton({
  pressed,
  onPressedChange,
  size = "sm",
  variant = "default",
  iconOnly = false,
  className = "",
  onClick,
  children,
  ...rest
}: ToggleButtonProps) {
  const activeCls = pressed
    ? variant === "primary"
      ? "ui-btn--primary"
      : "ui-btn--active"
    : "";
  const sizeCls = size === "sm" ? "ui-btn--sm" : "";
  const iconCls = iconOnly ? "ui-btn--icon" : "";

  return (
    <button
      type="button"
      aria-pressed={pressed}
      data-state={pressed ? "on" : "off"}
      className={`ui-btn ${activeCls} ${sizeCls} ${iconCls} ${className}`.trim()}
      onClick={(e) => {
        onPressedChange?.(!pressed);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
