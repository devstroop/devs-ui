import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "elevated" | "outlined" | "filled" | "flat";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  action?: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  children: ReactNode;
}

export function Card({
  title,
  action,
  variant = "elevated",
  padding = "md",
  className = "",
  style,
  children,
  ...rest
}: CardProps) {
  const classes = [
    "ui-card",
    variant !== "elevated" ? `ui-card--${variant}` : "",
    padding !== "md" ? `ui-card--pad-${padding}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={classes} style={style} {...rest}>
      {title || action ? (
        <div className="ui-card-header">
          {title ? <h2 className="ui-card-title">{title}</h2> : <span />}
          {action ? <div>{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
