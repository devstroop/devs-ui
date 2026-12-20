import type { HTMLAttributes, ReactNode } from "react";

export interface FooterProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Footer({ className = "", style, children, ...rest }: FooterProps) {
  return (
    <footer className={`ui-footer ${className}`.trim()} style={style} {...rest}>
      {children}
    </footer>
  );
}
