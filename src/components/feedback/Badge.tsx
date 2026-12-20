import type { HTMLAttributes, ReactNode } from "react";

export type BadgeTone = "ok" | "warn" | "err" | "info" | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

export type StatusPillProps = BadgeProps;

export function Badge({
  tone = "info",
  className = "",
  style,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span className={`ui-badge ui-badge--${tone} ${className}`.trim()} style={style} {...rest}>
      {children}
    </span>
  );
}

export function StatusPill({
  tone = "info",
  className = "",
  style,
  children,
  ...rest
}: StatusPillProps) {
  return (
    <span className={`ui-badge ui-badge--${tone} ${className}`.trim()} style={style} {...rest}>
      <span className="ui-status-dot" aria-hidden="true" />
      {children}
    </span>
  );
}
