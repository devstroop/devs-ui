import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  icon?: ReactNode;
  external?: boolean;
  underline?: "always" | "hover" | "none";
  disabled?: boolean;
  children: ReactNode;
}

export function Link({
  icon,
  external = false,
  underline = "hover",
  disabled = false,
  className = "",
  style,
  href,
  target,
  rel,
  onClick,
  children,
  ...rest
}: LinkProps) {
  return (
    <a
      {...rest}
      href={disabled ? undefined : href}
      role={disabled ? "link" : rest.role}
      tabIndex={disabled ? -1 : rest.tabIndex}
      target={external ? target ?? "_blank" : target}
      rel={external ? rel ?? "noopener noreferrer" : rel}
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={`ui-link ui-link--underline-${underline} ${
        disabled ? "ui-link--disabled" : ""
      } ${className}`.trim()}
      style={style}
    >
      {icon}
      <span>{children}</span>
      {external ? <Icon name="open_in_new" size={12} /> : null}
    </a>
  );
}
