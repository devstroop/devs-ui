import type { HTMLAttributes, ReactNode } from "react";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  children: ReactNode;
}

export function ButtonGroup({
  orientation = "horizontal",
  className = "",
  style,
  children,
  ...rest
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={`ui-button-group ui-button-group--${orientation} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}
