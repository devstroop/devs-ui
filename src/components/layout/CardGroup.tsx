import type { HTMLAttributes, ReactNode } from "react";

export interface CardGroupProps extends HTMLAttributes<HTMLDivElement> {
  responsive?: boolean;
  gap?: number;
  children: ReactNode;
}

export function CardGroup({
  responsive = true,
  gap = 12,
  className = "",
  style,
  children,
  ...rest
}: CardGroupProps) {
  return (
    <div
      className={`ui-card-group ${className}`.trim()}
      style={{
        display: "grid",
        gridTemplateColumns: responsive
          ? "repeat(auto-fit, minmax(min(220px, 100%), 1fr))"
          : "repeat(2, minmax(0, 1fr))",
        gap,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
