import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export type ColumnOrder = number | "first" | "last";

export interface ColumnProps extends HTMLAttributes<HTMLDivElement> {
  span?: number;
  spanXS?: number;
  spanSM?: number;
  spanMD?: number;
  spanLG?: number;
  spanXL?: number;
  spanXX?: number;
  offset?: number;
  offsetXS?: number;
  offsetSM?: number;
  offsetMD?: number;
  offsetLG?: number;
  offsetXL?: number;
  offsetXX?: number;
  order?: ColumnOrder;
  orderXS?: ColumnOrder;
  orderSM?: ColumnOrder;
  orderMD?: ColumnOrder;
  orderLG?: ColumnOrder;
  orderXL?: ColumnOrder;
  orderXX?: ColumnOrder;
  children: ReactNode;
}

type ColumnStyleVars = CSSProperties & {
  "--_col-span"?: number;
  "--_col-span-xs"?: number;
  "--_col-span-sm"?: number;
  "--_col-span-md"?: number;
  "--_col-span-lg"?: number;
  "--_col-span-xl"?: number;
  "--_col-span-xx"?: number;
  "--_col-start"?: string | number;
  "--_col-start-xs"?: string | number;
  "--_col-start-sm"?: string | number;
  "--_col-start-md"?: string | number;
  "--_col-start-lg"?: string | number;
  "--_col-start-xl"?: string | number;
  "--_col-start-xx"?: string | number;
  "--_col-order"?: number;
  "--_col-order-xs"?: number;
  "--_col-order-sm"?: number;
  "--_col-order-md"?: number;
  "--_col-order-lg"?: number;
  "--_col-order-xl"?: number;
  "--_col-order-xx"?: number;
};

function offsetToStart(offset?: number): string | number | undefined {
  if (offset === undefined) return undefined;
  return offset > 0 ? offset + 1 : "auto";
}

function resolveOrder(order?: ColumnOrder): number | undefined {
  if (order === undefined) return undefined;
  if (order === "first") return -1;
  if (order === "last") return 9999;
  return order;
}

export function Column({
  span = 1,
  spanXS,
  spanSM,
  spanMD,
  spanLG,
  spanXL,
  spanXX,
  offset,
  offsetXS,
  offsetSM,
  offsetMD,
  offsetLG,
  offsetXL,
  offsetXX,
  order,
  orderXS,
  orderSM,
  orderMD,
  orderLG,
  orderXL,
  orderXX,
  className = "",
  style,
  children,
  ...rest
}: ColumnProps) {
  // Cascade breakpoint values explicitly so nested <Column> elements never
  // inherit an ancestor Column's --_col-*-{bp} custom properties.
  const xsSpan = spanXS ?? span;
  const smSpan = spanSM ?? xsSpan;
  const mdSpan = spanMD ?? smSpan;
  const lgSpan = spanLG ?? mdSpan;
  const xlSpan = spanXL ?? lgSpan;
  const xxSpan = spanXX ?? xlSpan;

  const xsStart = offsetToStart(offsetXS ?? offset) ?? "auto";
  const smStart = offsetToStart(offsetSM) ?? xsStart;
  const mdStart = offsetToStart(offsetMD) ?? smStart;
  const lgStart = offsetToStart(offsetLG) ?? mdStart;
  const xlStart = offsetToStart(offsetXL) ?? lgStart;
  const xxStart = offsetToStart(offsetXX) ?? xlStart;

  const xsOrder = resolveOrder(orderXS ?? order) ?? 0;
  const smOrder = resolveOrder(orderSM) ?? xsOrder;
  const mdOrder = resolveOrder(orderMD) ?? smOrder;
  const lgOrder = resolveOrder(orderLG) ?? mdOrder;
  const xlOrder = resolveOrder(orderXL) ?? lgOrder;
  const xxOrder = resolveOrder(orderXX) ?? xlOrder;

  const colStyle: ColumnStyleVars = {
    "--_col-span": span,
    "--_col-span-xs": xsSpan,
    "--_col-span-sm": smSpan,
    "--_col-span-md": mdSpan,
    "--_col-span-lg": lgSpan,
    "--_col-span-xl": xlSpan,
    "--_col-span-xx": xxSpan,
    "--_col-start": offsetToStart(offset) ?? "auto",
    "--_col-start-xs": xsStart,
    "--_col-start-sm": smStart,
    "--_col-start-md": mdStart,
    "--_col-start-lg": lgStart,
    "--_col-start-xl": xlStart,
    "--_col-start-xx": xxStart,
    "--_col-order": resolveOrder(order) ?? 0,
    "--_col-order-xs": xsOrder,
    "--_col-order-sm": smOrder,
    "--_col-order-md": mdOrder,
    "--_col-order-lg": lgOrder,
    "--_col-order-xl": xlOrder,
    "--_col-order-xx": xxOrder,
    ...style,
  };

  return (
    <div className={`dx-col ${className}`.trim()} style={colStyle} {...rest}>
      {children}
    </div>
  );
}
