import type { HTMLAttributes } from "react";

export interface LogViewerProps extends HTMLAttributes<HTMLDivElement> {
  lines: string[];
  emptyLabel?: string;
}

export function LogViewer({
  lines,
  emptyLabel = "Waiting for logs...",
  className = "",
  style,
  ...rest
}: LogViewerProps) {
  return (
    <div
      className={`ui-logs ${className}`.trim()}
      tabIndex={0}
      role="log"
      aria-label="Live log output"
      aria-live="polite"
      style={style}
      {...rest}
    >
      {lines.length === 0 ? emptyLabel : lines.join("\n")}
    </div>
  );
}
