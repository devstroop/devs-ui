import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface BodyProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  footer?: ReactNode;
  contentClassName?: string;
  contentStyle?: React.CSSProperties;
  children: ReactNode;
}

export function Body({ ref, footer, className = "", style, contentClassName = "", contentStyle, children, ...rest }: BodyProps) {
  if (!footer) {
    return (
      <main
        ref={ref}
        className={`dx-body ${className} ${contentClassName}`.trim()}
        style={contentStyle ? { ...style, ...contentStyle } : style}
        {...rest}
      >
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
      <div className={`dx-body__content ${contentClassName}`.trim()} style={contentStyle}>
        {children}
      </div>
      <div className="dx-body__footer">{footer}</div>
    </main>
  );
}
