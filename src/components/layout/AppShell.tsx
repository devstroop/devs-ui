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
    <div className={`ui-shell ${className}`.trim()} style={style} {...rest}>
      <header className="ui-header">
        <div className="ui-brand">
          <span className="ui-brand-mark" aria-hidden="true">
            {mark}
          </span>
          <span>{title}</span>
          {subtitle ? <span className="ui-brand-subtitle">{subtitle}</span> : null}
        </div>
        {headerRight ? <div>{headerRight}</div> : null}
      </header>
      <main className="ui-main">{children}</main>
      {footer ?? null}
    </div>
  );
}
