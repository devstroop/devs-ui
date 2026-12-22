import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { UiVariant } from "../../types.js";

export type CardVariant = UiVariant;
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  action?: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  visible?: boolean;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

export function Card({
  title,
  action,
  variant = "filled",
  padding = "md",
  visible = true,
  ref,
  className = "",
  style,
  children,
  ...rest
}: CardProps) {
  if (!visible) return null;

  const classes = [
    "dx-card",
    `dx-card--${variant}`,
    padding !== "md" ? `dx-card--pad-${padding}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section ref={ref} className={classes} style={style} {...rest}>
      {title || action ? (
        <div className="dx-card-header">
          {title ? <h2 className="dx-card-title">{title}</h2> : <span />}
          {action ? <div>{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
