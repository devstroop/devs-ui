import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export type DividerAlignment = "start" | "center" | "end";
export type DividerLineType = "solid" | "dashed" | "dotted";

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  orientation?: "horizontal" | "vertical";
  text?: ReactNode;
  icon?: ReactNode;
  alignment?: DividerAlignment;
  lineType?: DividerLineType;
  inset?: boolean;
  decorative?: boolean;
  thickness?: number | string;
  color?: string;
}

type DividerStyleVars = CSSProperties & {
  "--_divider-thickness"?: string;
  "--_divider-color"?: string;
};

export function Divider({
  orientation = "horizontal",
  text,
  icon,
  alignment = "center",
  lineType = "solid",
  inset = false,
  decorative = false,
  thickness,
  color,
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

  const mergedStyle: DividerStyleVars | undefined =
    thickness !== undefined || color !== undefined || style
      ? {
          ...(thickness !== undefined
            ? { "--_divider-thickness": typeof thickness === "number" ? `${thickness}px` : thickness }
            : {}),
          ...(color !== undefined ? { "--_divider-color": color } : {}),
          ...style,
        }
      : undefined;

  const a11yProps = decorative
    ? { "aria-hidden": true as const }
    : { role: "separator" as const, "aria-orientation": orientation };

  if (hasContent) {
    return (
      <div
        {...a11yProps}
        className={classes}
        style={mergedStyle}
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
      {...a11yProps}
      className={classes}
      style={mergedStyle}
      {...rest}
    />
  );
}
