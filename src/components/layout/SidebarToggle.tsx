import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { renderIcon } from "../fundamentals/Icon.js";

export type SidebarToggleSize = "sm" | "md" | "lg";

export interface SidebarToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  ref?: Ref<HTMLButtonElement>;
  /** Material Symbols icon name or custom ReactNode. Defaults to "menu". */
  icon?: string | ReactNode;
  /** Accessible label. Defaults to "Collapse sidebar" / "Expand sidebar" when `expanded` is provided, otherwise "Toggle sidebar". */
  ariaLabel?: string;
  /** Current expanded state of the controlled sidebar (sets `aria-expanded`). */
  expanded?: boolean;
  /** ID of the controlled sidebar element (sets `aria-controls`). */
  controls?: string;
  /** Control size preset. Defaults to "md". */
  size?: SidebarToggleSize;
  /** When false, nothing is rendered. Defaults to true. */
  visible?: boolean;
}

const ICON_SIZE_MAP: Record<SidebarToggleSize, number> = {
  sm: 16,
  md: 18,
  lg: 20,
};

export function SidebarToggle({
  ref,
  icon = "menu",
  ariaLabel,
  expanded,
  controls,
  size = "md",
  visible = true,
  className = "",
  type = "button",
  ...rest
}: SidebarToggleProps) {
  if (!visible) return null;

  const resolvedAriaLabel =
    ariaLabel ??
    rest["aria-label"] ??
    (expanded !== undefined
      ? expanded
        ? "Collapse sidebar"
        : "Expand sidebar"
      : "Toggle sidebar");

  const classes = [
    "dx-sidebar-toggle",
    size !== "md" ? `dx-sidebar-toggle--${size}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={classes}
      aria-label={resolvedAriaLabel}
      aria-expanded={expanded ?? rest["aria-expanded"]}
      aria-controls={controls ?? rest["aria-controls"]}
    >
      <span className="dx-sidebar-toggle__icon" aria-hidden="true">
        {renderIcon(icon, { size: ICON_SIZE_MAP[size] })}
      </span>
    </button>
  );
}
