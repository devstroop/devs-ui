import type {
  CSSProperties,
  HTMLAttributes,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";

export type TableGridLines = "default" | "both" | "horizontal" | "vertical" | "none";
export type TableDensity = "default" | "compact";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  striped?: boolean;
  gridLines?: TableGridLines;
  density?: TableDensity;
  stickyHeader?: boolean;
  maxHeight?: number | string;
}

export function Table({
  className = "",
  striped = false,
  gridLines = "default",
  density = "default",
  stickyHeader = false,
  maxHeight,
  ...rest
}: TableProps) {
  const wrapClasses = [
    "ui-table-wrap",
    stickyHeader ? "ui-table-wrap--sticky" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const wrapStyle: CSSProperties | undefined =
    maxHeight !== undefined
      ? { maxHeight }
      : stickyHeader
        ? { maxHeight: 360 }
        : undefined;

  const tableClasses = [
    "ui-table",
    striped ? "ui-table--striped" : "",
    density === "compact" ? "ui-table--compact" : "",
    gridLines === "both" ? "ui-table--lines-both" : "",
    gridLines === "vertical" ? "ui-table--lines-vertical" : "",
    gridLines === "none" ? "ui-table--lines-none" : "",
    stickyHeader ? "ui-table--sticky-header" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapClasses} style={wrapStyle}>
      <table className={tableClasses} {...rest} />
    </div>
  );
}

export function TableHeader(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead {...props} />;
}

export function TableBody(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...props} />;
}

export function TableFooter(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tfoot {...props} />;
}

export function TableRow(props: HTMLAttributes<HTMLTableRowElement>) {
  return <tr {...props} />;
}

export function TableHeaderCell(props: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th {...props} />;
}

export function TableCell(props: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} />;
}
