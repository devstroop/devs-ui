import type { HTMLAttributes, ReactNode } from "react";

export type ToolbarOverflowMode = "wrap" | "scroll";

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  overflowMode?: ToolbarOverflowMode;
  children: ReactNode;
}

export function Toolbar({
  overflowMode = "wrap",
  className = "",
  style,
  children,
  ...rest
}: ToolbarProps) {
  return (
    <div
      role="toolbar"
      className={`ui-toolbar ui-toolbar--${overflowMode} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ToolbarSeparator() {
  return <span role="separator" aria-orientation="vertical" className="ui-toolbar__sep" />;
}

export function ToolbarSpacer() {
  return <span className="ui-toolbar__spacer" />;
}
