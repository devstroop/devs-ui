import type { HTMLAttributes, ReactNode } from "react";

export interface NavItem {
  id: string;
  label: string;
  count?: number | string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface SidebarShellProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  brandTitle: string;
  brandSubtitle?: string;
  mark?: string;
  groups: NavGroup[];
  activeId: string;
  onSelect: (id: string) => void;
  sidebarFooter?: ReactNode;
  topbarTitle: string;
  topbarRight?: ReactNode;
  children: ReactNode;
}

export function SidebarShell({
  brandTitle,
  brandSubtitle,
  mark = "OT",
  groups,
  activeId,
  onSelect,
  sidebarFooter,
  topbarTitle,
  topbarRight,
  className = "",
  style,
  children,
  ...rest
}: SidebarShellProps) {
  return (
    <div className={`ui-workspace ${className}`.trim()} style={style} {...rest}>
      <aside className="ui-sidebar">
        <div className="ui-sidebar-top">
          <div className="ui-brand">
            <span className="ui-brand-mark" aria-hidden="true">
              {mark}
            </span>
            <div className="ui-sidebar-shell__brand-text">
              <span className="ui-sidebar-shell__brand-title">{brandTitle}</span>
              {brandSubtitle ? (
                <span className="ui-brand-subtitle">{brandSubtitle}</span>
              ) : null}
            </div>
          </div>

          <nav aria-label="Primary navigation" className="ui-sidebar-shell__nav">
            {groups.map((group, idx) => (
              <div key={`${group.label}-${idx}`} className="ui-nav-group">
                <div className="ui-nav-label">{group.label}</div>
                {group.items.map((item) => {
                  const active = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`ui-nav-item ${active ? "ui-nav-item--active" : ""}`.trim()}
                      onClick={() => onSelect(item.id)}
                      aria-current={active ? "page" : undefined}
                    >
                      <span>{item.label}</span>
                      {item.count !== undefined ? (
                        <span className="ui-nav-count">{item.count}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {sidebarFooter ? <div className="ui-sidebar-footer">{sidebarFooter}</div> : null}
      </aside>

      <div className="ui-workspace-main">
        <header className="ui-topbar">
          <h1 className="ui-topbar-title">{topbarTitle}</h1>
          {topbarRight ? <div className="ui-sidebar-shell__topbar-right">{topbarRight}</div> : null}
        </header>
        <main className="ui-content">{children}</main>
      </div>
    </div>
  );
}
