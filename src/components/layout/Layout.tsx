import type { HTMLAttributes, ReactNode } from "react";

export interface LayoutProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Layout({ className = "", style, children, ...rest }: LayoutProps) {
  return (
    <div className={`ui-layout ${className}`.trim()} style={style} {...rest}>
      {children}
    </div>
  );
}
