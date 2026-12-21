import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  icon?: string | ReactNode;
  iconColor?: string;
  text?: string;
  image?: string;
  imageAlt?: string;
  active?: boolean;
  external?: boolean;
  underline?: "always" | "hover" | "none";
  disabled?: boolean;
  children?: ReactNode;
}

export function Link({
  icon,
  iconColor,
  text,
  image,
  imageAlt = "",
  active = false,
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
  const label = children ?? text;

  return (
    <a
      {...rest}
      href={disabled ? undefined : href}
      role={disabled ? "link" : rest.role}
      tabIndex={disabled ? -1 : rest.tabIndex}
      target={external ? target ?? "_blank" : target}
      rel={external ? rel ?? "noopener noreferrer" : rel}
      aria-current={active ? (rest["aria-current"] ?? "page") : rest["aria-current"]}
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      className={`ui-link ui-link--underline-${underline} ${
        active ? "ui-link--active" : ""
      } ${disabled ? "ui-link--disabled" : ""} ${className}`.trim()}
      style={style}
    >
      {image ? (
        <img src={image} alt={imageAlt} className="ui-link__image" />
      ) : (
        renderIcon(icon, { size: 16, color: iconColor })
      )}
      {label !== undefined && label !== null ? <span>{label}</span> : null}
      {external ? <Icon name="open_in_new" size={12} /> : null}
    </a>
  );
}
