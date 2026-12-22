import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { UiSeverity, UiShade, UiSize, UiVariant } from "../../types.js";

export type BadgeSeverity = UiSeverity;
export type BadgeVariant = UiVariant;
export type BadgeShade = UiShade;
export type BadgeSize = UiSize;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic color role (9 Radzen BadgeStyle severities). Defaults to `"primary"`. */
  severity?: BadgeSeverity;
  /** Surface variant: filled | flat | outlined | text. Defaults to `"filled"`. */
  variant?: BadgeVariant;
  /** Intensity shade within the severity (Radzen Shade parity). Ignored on light/dark. */
  shade?: BadgeShade;
  /** Size tier: xs | sm | md | lg | xl. Defaults to `"md"`. */
  size?: BadgeSize;
  /** Render with capsule/pill border radius (Radzen IsPill parity). Defaults to `false`. */
  pill?: boolean;
  /** Text content (overridden by `children` when provided). */
  text?: string;
  /** Render nothing when false (Radzen Visible parity). Defaults to `true`. */
  visible?: boolean;
  /** Optional React 19 ref forwarded to the badge element. */
  ref?: Ref<HTMLSpanElement>;
  children?: ReactNode;
}

export type StatusPillProps = BadgeProps;

export function Badge({
  severity = "primary",
  variant = "filled",
  shade = "default",
  size = "md",
  pill = false,
  text,
  visible = true,
  className = "",
  style,
  children,
  ref,
  ...rest
}: BadgeProps) {
  if (visible === false) return null;

  const unshaded = severity === "light" || severity === "dark";
  const content = children !== undefined && children !== null ? children : text;

  const classes = [
    "dx-badge",
    `dx-variant--${variant}`,
    `dx-tone--${severity}`,
    !unshaded && shade !== "default" ? `dx-shade--${shade}` : "",
    size !== "md" ? `dx-badge--${size}` : "",
    pill ? "dx-badge--pill" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span ref={ref} className={classes} style={style} {...rest}>
      {content}
    </span>
  );
}

export function StatusPill({
  severity = "info",
  variant = "flat",
  shade = "lighter",
  size = "md",
  pill = true,
  text,
  visible = true,
  className = "",
  style,
  children,
  ref,
  ...rest
}: StatusPillProps) {
  if (visible === false) return null;

  const content = children !== undefined && children !== null ? children : text;

  return (
    <Badge
      ref={ref}
      severity={severity}
      variant={variant}
      shade={shade}
      size={size}
      pill={pill}
      className={`dx-status-pill ${className}`.trim()}
      style={style}
      {...rest}
    >
      <span className="dx-status-dot" aria-hidden="true" />
      {content}
    </Badge>
  );
}
