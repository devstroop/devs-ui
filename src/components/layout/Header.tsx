import type { HTMLAttributes, ReactNode } from "react";

export interface HeaderProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Header({ className = "", style, children, ...rest }: HeaderProps) {
  return (
    <header className={`dx-layout-header ${className}`.trim()} style={style} {...rest}>
      {children}
    </header>
  );
}
