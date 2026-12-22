import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";

export type SidebarPosition = "start" | "end" | "left" | "right";
export type SidebarMode = "push" | "overlay" | "icon-rail";

function toCssLength(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value;
}

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  responsive?: boolean;
  responsiveMaxWidth?: string;
  fullHeight?: boolean;
  position?: SidebarPosition;
  /**
   * Layout behavior for the sidebar:
   * - `"push"` (default): occupies a grid column and collapses to 0 width.
   * - `"overlay"`: floats over the body with an optional backdrop.
   * - `"icon-rail"`: collapses to `collapsedWidth` while remaining visible and interactive.
   */
  mode?: SidebarMode;
  width?: number | string;
  /** Collapsed width used when `mode="icon-rail"`. Defaults to `56`. */
  collapsedWidth?: number | string;
  /** Show a dimmed backdrop behind the sidebar when `mode="overlay"` and expanded. Defaults to `true`. */
  showBackdrop?: boolean;
  /** Collapse the overlay sidebar when clicking the backdrop. Defaults to `true`. */
  closeOnBackdropClick?: boolean;
  /** Collapse the overlay sidebar on Escape key press. Defaults to `true`. */
  closeOnEsc?: boolean;
  /** Render a top border on the footer slot. Defaults to `true`. */
  footerBorder?: boolean;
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
  mode = "push",
  width = 240,
  collapsedWidth = 56,
  showBackdrop = true,
  closeOnBackdropClick = true,
  closeOnEsc = true,
  footerBorder = true,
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
  const isExpandedRef = useRef(isExpanded);
  isExpandedRef.current = isExpanded;

  const updateExpanded = useCallback((next: boolean) => {
    setInternalExpanded(next);
    onExpandedChangeRef.current?.(next);
  }, []);

  useEffect(() => {
    if (!responsive) {
      setInternalExpanded(expanded ?? true);
      return;
    }
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mq = window.matchMedia(`(max-width: ${responsiveMaxWidth})`);

    if (mq.matches && isExpandedRef.current) {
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

  // Keep collapsed sidebar inert only when it is hidden (push / overlay),
  // never in icon-rail mode where icons remain visible and interactive.
  const isHidden = !isExpanded && mode !== "icon-rail";

  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    el.inert = isHidden;
  }, [isHidden]);

  // Escape-to-close in overlay mode
  useEffect(() => {
    if (mode !== "overlay" || !isExpanded || !closeOnEsc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        updateExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, isExpanded, closeOnEsc, updateExpanded]);

  const canonicalPosition = position === "left" ? "start" : position === "right" ? "end" : position;
  const physicalPositionClass =
    position === "left"
      ? "dx-layout-sidebar--left"
      : position === "right"
        ? "dx-layout-sidebar--right"
        : "";

  const classes = [
    "dx-layout-sidebar",
    isExpanded ? "dx-layout-sidebar--expanded" : "dx-layout-sidebar--collapsed",
    responsive ? "dx-layout-sidebar--responsive" : "",
    fullHeight ? "dx-layout-sidebar--fullheight" : "",
    mode !== "push" ? `dx-layout-sidebar--${mode}` : "",
    `dx-layout-sidebar--${canonicalPosition}`,
    physicalPositionClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle = {
    "--dx-sidebar-width": toCssLength(width),
    ...(mode === "icon-rail" ? { "--_sidebar-collapsed-width": toCssLength(collapsedWidth) } : {}),
    ...style,
  } as CSSProperties;

  const aside = (
    <aside
      {...rest}
      ref={asideRef}
      aria-hidden={isHidden ? true : undefined}
      data-mode={mode}
      data-collapsed={isExpanded ? undefined : "true"}
      className={classes}
      style={mergedStyle}
    >
      {header ? <div className="dx-layout-sidebar__header">{header}</div> : null}
      <div className="dx-layout-sidebar__body">{children}</div>
      {footer ? (
        <div
          className={`dx-layout-sidebar__footer ${
            footerBorder ? "" : "dx-layout-sidebar__footer--borderless"
          }`.trim()}
        >
          {footer}
        </div>
      ) : null}
    </aside>
  );

  if (mode === "overlay" && isExpanded && showBackdrop) {
    return (
      <>
        <div
          className="dx-layout-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => {
            if (closeOnBackdropClick) updateExpanded(false);
          }}
        />
        {aside}
      </>
    );
  }

  return aside;
}
