import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export interface ColumnProps extends HTMLAttributes<HTMLDivElement> {
  span?: number;
  spanXS?: number;
  spanSM?: number;
  spanMD?: number;
  spanLG?: number;
  spanXL?: number;
  offset?: number;
  offsetXS?: number;
  offsetSM?: number;
  offsetMD?: number;
  offsetLG?: number;
  offsetXL?: number;
  children: ReactNode;
}

type ColumnStyleVars = CSSProperties & {
  "--_col-span"?: number;
  "--_col-span-xs"?: number;
  "--_col-span-sm"?: number;
  "--_col-span-md"?: number;
  "--_col-span-lg"?: number;
  "--_col-span-xl"?: number;
  "--_col-start"?: string | number;
  "--_col-start-xs"?: string | number;
  "--_col-start-sm"?: string | number;
  "--_col-start-md"?: string | number;
  "--_col-start-lg"?: string | number;
  "--_col-start-xl"?: string | number;
};

function offsetToStart(offset?: number): string | number | undefined {
  if (offset === undefined) return undefined;
  return offset > 0 ? offset + 1 : "auto";
}

export function Column({
  span = 1,
  spanXS,
  spanSM,
  spanMD,
  spanLG,
  spanXL,
  offset,
  offsetXS,
  offsetSM,
  offsetMD,
  offsetLG,
  offsetXL,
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
    ...(offset !== undefined ? { "--_col-start": offsetToStart(offset) } : {}),
    ...(offsetXS !== undefined ? { "--_col-start-xs": offsetToStart(offsetXS) } : {}),
    ...(offsetSM !== undefined ? { "--_col-start-sm": offsetToStart(offsetSM) } : {}),
    ...(offsetMD !== undefined ? { "--_col-start-md": offsetToStart(offsetMD) } : {}),
    ...(offsetLG !== undefined ? { "--_col-start-lg": offsetToStart(offsetLG) } : {}),
    ...(offsetXL !== undefined ? { "--_col-start-xl": offsetToStart(offsetXL) } : {}),
    ...style,
  };

  return (
    <div className={`ui-col ${className}`.trim()} style={colStyle} {...rest}>
      {children}
    </div>
  );
}
