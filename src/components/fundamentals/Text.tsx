import type { HTMLAttributes, ReactNode } from "react";

export type TextStyle =
  | "display1"
  | "display2"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "button"
  | "caption"
  | "overline";

export type TextAlign = "start" | "center" | "end" | "justify";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div" | "small";
  variant?: TextStyle;
  align?: TextAlign;
  anchor?: boolean | string;
  muted?: boolean;
  mono?: boolean;
  truncate?: boolean;
  nowrap?: boolean;
  children: ReactNode;
}

const HEADING_VARIANTS = new Set<TextStyle>(["h1", "h2", "h3", "h4", "h5", "h6"]);

function slugify(value: ReactNode): string {
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function Text({
  as,
  variant = "body1",
  align,
  anchor,
  muted = false,
  mono = false,
  truncate = false,
  nowrap = false,
  id,
  className = "",
  style,
  children,
  ...rest
}: TextProps) {
  const defaultTag =
    variant === "display1" || variant === "display2"
      ? "h1"
      : HEADING_VARIANTS.has(variant)
        ? (variant as "h1" | "h2" | "h3" | "h4" | "h5" | "h6")
        : "p";
  const Tag = as ?? defaultTag;

  const resolvedId =
    id ??
    ((typeof anchor === "string" ? anchor : anchor ? slugify(children) : undefined) || undefined);
  const showAnchor = Boolean(anchor && resolvedId);

  const classes = [
    "ui-text",
    `ui-text--${variant}`,
    align ? `ui-text--align-${align}` : "",
    muted ? "ui-text--muted" : "",
    mono ? "ui-text--mono" : "",
    truncate ? "ui-text--truncate" : "",
    nowrap ? "ui-text--nowrap" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag id={resolvedId} className={classes} style={style} {...rest}>
      {children}
      {showAnchor ? (
        <a
          href={`#${resolvedId}`}
          className="ui-text__anchor"
          aria-label={`Link to ${typeof children === "string" ? children : resolvedId}`}
        >
          #
        </a>
      ) : null}
    </Tag>
  );
}
