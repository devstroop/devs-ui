import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

export type SidebarPosition = "start" | "end";

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  responsive?: boolean;
  responsiveMaxWidth?: string;
  fullHeight?: boolean;
  position?: SidebarPosition;
  width?: number;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function Sidebar({
  expanded,
  onExpandedChange,
  responsive = true,
  responsiveMaxWidth = "768px",
  fullHeight = false,
  position = "start",
  width = 240,
  header,
  footer,
  className = "",
  style,
  children,
  ...rest
}: SidebarProps) {
  const [internalExpanded, setInternalExpanded] = useState<boolean>(() => expanded ?? true);

  const asideRef = useRef<HTMLElement | null>(null);
  const onExpandedChangeRef = useRef(onExpandedChange);
  onExpandedChangeRef.current = onExpandedChange;

  const isControlled = expanded !== undefined;
  const isExpanded = isControlled ? expanded : internalExpanded;

  useEffect(() => {
    if (!responsive) {
      setInternalExpanded(expanded ?? true);
      return;
    }
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mq = window.matchMedia(`(max-width: ${responsiveMaxWidth})`);

    if (mq.matches) {
      setInternalExpanded(false);
      onExpandedChangeRef.current?.(false);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      const next = !e.matches;
      setInternalExpanded(next);
      onExpandedChangeRef.current?.(next);
    };

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, [responsive, responsiveMaxWidth]);

  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    el.inert = !isExpanded;
  }, [isExpanded]);

  const classes = [
    "ui-layout-sidebar",
    isExpanded ? "ui-layout-sidebar--expanded" : "ui-layout-sidebar--collapsed",
    responsive ? "ui-layout-sidebar--responsive" : "",
    fullHeight ? "ui-layout-sidebar--fullheight" : "",
    `ui-layout-sidebar--${position}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle = {
    "--ui-sidebar-width": `${width}px`,
    ...style,
  } as CSSProperties;

  return (
    <aside
      {...rest}
      ref={asideRef}
      aria-hidden={isExpanded ? undefined : true}
      className={classes}
      style={mergedStyle}
    >
      {header ? <div className="ui-layout-sidebar__header">{header}</div> : null}
      <div className="ui-layout-sidebar__body">{children}</div>
      {footer ? <div className="ui-layout-sidebar__footer">{footer}</div> : null}
    </aside>
  );
}
