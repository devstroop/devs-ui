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
    <div className={`dx-workspace ${className}`.trim()} style={style} {...rest}>
      <aside className="dx-sidebar">
        <div className="dx-sidebar-top">
          <div className="dx-brand">
            <span className="dx-brand-mark" aria-hidden="true">
              {mark}
            </span>
            <div className="dx-sidebar-shell__brand-text">
              <span className="dx-sidebar-shell__brand-title">{brandTitle}</span>
              {brandSubtitle ? (
                <span className="dx-brand-subtitle">{brandSubtitle}</span>
              ) : null}
            </div>
          </div>

          <nav aria-label="Primary navigation" className="dx-sidebar-shell__nav">
            {groups.map((group, idx) => (
              <div key={`${group.label}-${idx}`} className="dx-nav-group">
                <div className="dx-nav-label">{group.label}</div>
                {group.items.map((item) => {
                  const active = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`dx-nav-item ${active ? "dx-nav-item--active" : ""}`.trim()}
                      onClick={() => onSelect(item.id)}
                      aria-current={active ? "page" : undefined}
                    >
                      <span>{item.label}</span>
                      {item.count !== undefined ? (
                        <span className="dx-nav-count">{item.count}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {sidebarFooter ? <div className="dx-sidebar-footer">{sidebarFooter}</div> : null}
      </aside>

      <div className="dx-workspace-main">
        <header className="dx-topbar">
          <h1 className="dx-topbar-title">{topbarTitle}</h1>
          {topbarRight ? <div className="dx-sidebar-shell__topbar-right">{topbarRight}</div> : null}
        </header>
        <main className="dx-content">{children}</main>
      </div>
    </div>
  );
}
