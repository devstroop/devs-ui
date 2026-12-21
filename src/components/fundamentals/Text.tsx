import type { HTMLAttributes, ReactNode } from "react";

export type TextStyle =
  | "display1"
  | "display2"
  | "display3"
  | "display4"
  | "display5"
  | "display6"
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

export type TextAlign =
  | "start"
  | "center"
  | "end"
  | "justify"
  | "left"
  | "right"
  | "justifyAll";

export type TextTag =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "span"
  | "div"
  | "small"
  | "a"
  | "button"
  | "pre";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: TextTag;
  variant?: TextStyle;
  align?: TextAlign;
  anchor?: boolean | string;
  /** Custom accessible label for the deep-link anchor element. */
  anchorAriaLabel?: string;
  muted?: boolean;
  mono?: boolean;
  truncate?: boolean;
  nowrap?: boolean;
  children: ReactNode;
}

const DEFAULT_TAG_BY_VARIANT: Record<TextStyle, TextTag> = {
  display1: "h1",
  display2: "h2",
  display3: "h3",
  display4: "h4",
  display5: "h5",
  display6: "h6",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  subtitle1: "h6",
  subtitle2: "h6",
  body1: "p",
  body2: "p",
  button: "span",
  caption: "span",
  overline: "span",
};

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
  anchorAriaLabel,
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
  const Tag = as ?? DEFAULT_TAG_BY_VARIANT[variant];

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
          aria-label={
            anchorAriaLabel ?? `Link to ${typeof children === "string" ? children : resolvedId}`
          }
        >
          #
        </a>
      ) : null}
    </Tag>
  );
}
