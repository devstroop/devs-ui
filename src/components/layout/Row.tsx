import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export interface RowProps extends HTMLAttributes<HTMLDivElement> {
  columns?: number;
  columnsXS?: number;
  columnsSM?: number;
  columnsMD?: number;
  columnsLG?: number;
  columnsXL?: number;
  columnsXX?: number;
  minColumnWidth?: number;
  gap?: number | string;
  rowGap?: number | string;
  columnGap?: number | string;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  children: ReactNode;
}

type RowStyleVars = CSSProperties & {
  "--_row-cols"?: number;
  "--_row-cols-xs"?: number;
  "--_row-cols-sm"?: number;
  "--_row-cols-md"?: number;
  "--_row-cols-lg"?: number;
  "--_row-cols-xl"?: number;
  "--_row-cols-xx"?: number;
};

export function Row({
  columns = 12,
  columnsXS,
  columnsSM,
  columnsMD,
  columnsLG,
  columnsXL,
  columnsXX,
  minColumnWidth,
  gap = 12,
  rowGap,
  columnGap,
  align,
  justify,
  className = "",
  style,
  children,
  ...rest
}: RowProps) {
  const rowStyle: RowStyleVars = {
    "--_row-cols": columns,
    ...(columnsXS !== undefined ? { "--_row-cols-xs": columnsXS } : {}),
    ...(columnsSM !== undefined ? { "--_row-cols-sm": columnsSM } : {}),
    ...(columnsMD !== undefined ? { "--_row-cols-md": columnsMD } : {}),
    ...(columnsLG !== undefined ? { "--_row-cols-lg": columnsLG } : {}),
    ...(columnsXL !== undefined ? { "--_row-cols-xl": columnsXL } : {}),
    ...(columnsXX !== undefined ? { "--_row-cols-xx": columnsXX } : {}),
    ...(minColumnWidth
      ? {
          gridTemplateColumns: `repeat(auto-fit, minmax(min(${minColumnWidth}px, 100%), 1fr))`,
        }
      : {}),
    gap,
    ...(rowGap !== undefined ? { rowGap } : {}),
    ...(columnGap !== undefined ? { columnGap } : {}),
    ...(align !== undefined ? { alignItems: align } : {}),
    ...(justify !== undefined ? { justifyContent: justify } : {}),
    ...style,
  };

  return (
    <div className={`ui-row ${className}`.trim()} style={rowStyle} {...rest}>
      {children}
    </div>
  );
}
