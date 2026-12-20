import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface FabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function Fab({
  icon,
  label,
  size = "md",
  className = "",
  style,
  ...rest
}: FabProps) {
  return (
    <button
      type="button"
      className={`ui-fab ui-fab--${size} ${label ? "ui-fab--extended" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {icon}
      {label ? <span>{label}</span> : null}
    </button>
  );
}
