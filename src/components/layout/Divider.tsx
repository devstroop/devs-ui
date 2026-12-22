import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { renderIcon } from "../fundamentals/Icon.js";

export type DividerAlignment = "start" | "center" | "end";
export type DividerLineType = "solid" | "dashed" | "dotted";

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  orientation?: "horizontal" | "vertical";
  text?: ReactNode;
  icon?: string | ReactNode;
  alignment?: DividerAlignment;
  lineType?: DividerLineType;
  /** Boolean inset using default spacing, or an explicit CSS length / pixel number. */
  inset?: boolean | number | string;
  /** Gap between the divider line and label/children content. */
  gap?: number | string;
  decorative?: boolean;
  thickness?: number | string;
  color?: string;
  /** Custom label content slot rendered inside the divider. */
  children?: ReactNode;
}

type DividerStyleVars = CSSProperties & {
  "--_divider-thickness"?: string;
  "--_divider-color"?: string;
  "--_divider-inset"?: string;
  "--_divider-gap"?: string;
};

function toCssLength(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value;
}

export function Divider({
  orientation = "horizontal",
  text,
  icon,
  alignment = "center",
  lineType = "solid",
  inset = false,
  gap,
  decorative = false,
  thickness,
  color,
  children,
  className = "",
  style,
  ...rest
}: DividerProps) {
  const hasChildren = children !== undefined && children !== null && children !== false && children !== "";
  const hasText = text !== undefined && text !== null && text !== "";
  const iconNode = renderIcon(icon, { size: 16 });
  const hasContent = hasChildren || hasText || Boolean(iconNode);
  const hasInset = inset !== false && inset !== undefined && inset !== "";

  const classes = [
    "dx-divider",
    `dx-divider--${orientation}`,
    `dx-divider--${lineType}`,
    hasInset ? "dx-divider--inset" : "",
    hasContent ? "dx-divider--with-content" : "",
    hasContent ? `dx-divider--align-${alignment}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const customInset =
    typeof inset === "number" || (typeof inset === "string" && inset.trim() !== "")
      ? toCssLength(inset)
      : undefined;

  const mergedStyle: DividerStyleVars | undefined =
    thickness !== undefined ||
    color !== undefined ||
    customInset !== undefined ||
    gap !== undefined ||
    style
      ? {
          ...(thickness !== undefined ? { "--_divider-thickness": toCssLength(thickness) } : {}),
          ...(color !== undefined ? { "--_divider-color": color } : {}),
          ...(customInset !== undefined ? { "--_divider-inset": customInset } : {}),
          ...(gap !== undefined ? { "--_divider-gap": toCssLength(gap) } : {}),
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
        <span className="dx-divider__content">
          {iconNode ? <span className="dx-divider__icon" aria-hidden="true">{iconNode}</span> : null}
          {hasText ? <span className="dx-divider__text">{text}</span> : null}
          {hasChildren ? children : null}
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
