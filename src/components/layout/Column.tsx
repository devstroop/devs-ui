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
  const colStyle: ColumnStyleVars = {
    "--_col-span": span,
    ...(spanXS !== undefined ? { "--_col-span-xs": spanXS } : {}),
    ...(spanSM !== undefined ? { "--_col-span-sm": spanSM } : {}),
    ...(spanMD !== undefined ? { "--_col-span-md": spanMD } : {}),
    ...(spanLG !== undefined ? { "--_col-span-lg": spanLG } : {}),
    ...(spanXL !== undefined ? { "--_col-span-xl": spanXL } : {}),
    ...(spanXX !== undefined ? { "--_col-span-xx": spanXX } : {}),
    ...(offset !== undefined ? { "--_col-start": offsetToStart(offset) } : {}),
    ...(offsetXS !== undefined ? { "--_col-start-xs": offsetToStart(offsetXS) } : {}),
    ...(offsetSM !== undefined ? { "--_col-start-sm": offsetToStart(offsetSM) } : {}),
    ...(offsetMD !== undefined ? { "--_col-start-md": offsetToStart(offsetMD) } : {}),
    ...(offsetLG !== undefined ? { "--_col-start-lg": offsetToStart(offsetLG) } : {}),
    ...(offsetXL !== undefined ? { "--_col-start-xl": offsetToStart(offsetXL) } : {}),
    ...(offsetXX !== undefined ? { "--_col-start-xx": offsetToStart(offsetXX) } : {}),
    ...(order !== undefined ? { "--_col-order": resolveOrder(order) } : {}),
    ...(orderXS !== undefined ? { "--_col-order-xs": resolveOrder(orderXS) } : {}),
    ...(orderSM !== undefined ? { "--_col-order-sm": resolveOrder(orderSM) } : {}),
    ...(orderMD !== undefined ? { "--_col-order-md": resolveOrder(orderMD) } : {}),
    ...(orderLG !== undefined ? { "--_col-order-lg": resolveOrder(orderLG) } : {}),
    ...(orderXL !== undefined ? { "--_col-order-xl": resolveOrder(orderXL) } : {}),
    ...(orderXX !== undefined ? { "--_col-order-xx": resolveOrder(orderXX) } : {}),
    ...style,
  };

  return (
    <div className={`ui-col ${className}`.trim()} style={colStyle} {...rest}>
      {children}
    </div>
  );
}
