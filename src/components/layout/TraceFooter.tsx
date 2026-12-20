import type { HTMLAttributes, ReactNode } from "react";

export interface TraceFooterProps extends HTMLAttributes<HTMLElement> {
  items: string[];
  right?: ReactNode;
}

export function TraceFooter({
  items,
  right,
  className = "",
  style,
  ...rest
}: TraceFooterProps) {
  return (
    <footer className={`ui-trace-footer ${className}`.trim()} style={style} {...rest}>
      <div className="ui-trace-items">
        {items.map((item, idx) => (
          <span key={`${item}-${idx}`}>{item}</span>
        ))}
      </div>
      {right ? <div>{right}</div> : null}
    </footer>
  );
}
