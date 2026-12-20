import type { HTMLAttributes, ReactNode } from "react";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal";
  reverse?: boolean;
  gap?: number;
  align?: "stretch" | "start" | "center" | "end";
  justify?: "start" | "center" | "end" | "space-between";
  wrap?: boolean;
  children: ReactNode;
}

export function Stack({
  orientation = "vertical",
  reverse = false,
  gap = 8,
  align = "stretch",
  justify = "start",
  wrap = false,
  className = "",
  style,
  children,
  ...rest
}: StackProps) {
  const flexDirection =
    orientation === "horizontal"
      ? reverse
        ? "row-reverse"
        : "row"
      : reverse
        ? "column-reverse"
        : "column";

  return (
    <div
      className={`ui-stack ${className}`.trim()}
      style={{
        display: "flex",
        flexDirection,
        gap,
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? "wrap" : "nowrap",
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
