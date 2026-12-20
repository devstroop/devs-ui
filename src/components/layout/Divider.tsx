import type { HTMLAttributes, ReactNode } from "react";

export type DividerAlignment = "start" | "center" | "end";
export type DividerLineType = "solid" | "dashed" | "dotted";

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  orientation?: "horizontal" | "vertical";
  text?: ReactNode;
  icon?: ReactNode;
  alignment?: DividerAlignment;
  lineType?: DividerLineType;
  inset?: boolean;
}

export function Divider({
  orientation = "horizontal",
  text,
  icon,
  alignment = "center",
  lineType = "solid",
  inset = false,
  className = "",
  style,
  ...rest
}: DividerProps) {
  const hasContent = (text !== undefined && text !== null && text !== "") || Boolean(icon);
  const classes = [
    "ui-divider",
    `ui-divider--${orientation}`,
    `ui-divider--${lineType}`,
    inset ? "ui-divider--inset" : "",
    hasContent ? "ui-divider--with-content" : "",
    hasContent ? `ui-divider--align-${alignment}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (hasContent) {
    return (
      <div
        role="separator"
        aria-orientation={orientation}
        className={classes}
        style={style}
        {...rest}
      >
        <span className="ui-divider__content">
          {icon ? <span className="ui-divider__icon" aria-hidden="true">{icon}</span> : null}
          {text ? <span className="ui-divider__text">{text}</span> : null}
        </span>
      </div>
    );
  }

  return (
    <hr
      role="separator"
      aria-orientation={orientation}
      className={classes}
      style={style}
      {...rest}
    />
  );
}
