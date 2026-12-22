import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface BodyProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  footer?: ReactNode;
  children: ReactNode;
}

export function Body({ ref, footer, className = "", style, children, ...rest }: BodyProps) {
  if (!footer) {
    return (
      <main ref={ref} className={`dx-body ${className}`.trim()} style={style} {...rest}>
        {children}
      </main>
    );
  }

  return (
    <main
      ref={ref}
      className={`dx-body dx-body--with-footer ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div className="dx-body__content">{children}</div>
      <div className="dx-body__footer">{footer}</div>
    </main>
  );
}
