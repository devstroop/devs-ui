import type { HTMLAttributes, ReactNode } from "react";

export type StackAlign = "stretch" | "start" | "center" | "end" | "baseline";
export type StackJustify =
  | "start"
  | "center"
  | "end"
  | "space-between"
  | "space-around"
  | "space-evenly";
export type StackWrap = boolean | "nowrap" | "wrap" | "wrap-reverse";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal";
  reverse?: boolean;
  gap?: number | string;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: StackWrap;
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

  const flexWrap = typeof wrap === "boolean" ? (wrap ? "wrap" : "nowrap") : wrap;

  return (
    <div
      className={`dx-stack ${className}`.trim()}
      style={{
        display: "flex",
        flexDirection,
        gap,
        alignItems: align,
        justifyContent: justify,
        flexWrap,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
