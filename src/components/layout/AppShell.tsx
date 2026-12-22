import type { HTMLAttributes, ReactNode } from "react";

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  mark?: string;
  headerRight?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  title,
  subtitle,
  mark = "OT",
  headerRight,
  footer,
  className = "",
  style,
  children,
  ...rest
}: AppShellProps) {
  return (
    <div className={`dx-shell ${className}`.trim()} style={style} {...rest}>
      <header className="dx-header">
        <div className="dx-brand">
          <span className="dx-brand-mark" aria-hidden="true">
            {mark}
          </span>
          <span>{title}</span>
          {subtitle ? <span className="dx-brand-subtitle">{subtitle}</span> : null}
        </div>
        {headerRight ? <div>{headerRight}</div> : null}
      </header>
      <main className="dx-main">{children}</main>
      {footer ?? null}
    </div>
  );
}
