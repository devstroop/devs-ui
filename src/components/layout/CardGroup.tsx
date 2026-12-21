import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface CardGroupProps extends HTMLAttributes<HTMLDivElement> {
  responsive?: boolean;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export function CardGroup({
  responsive = true,
  visible = true,
  ref,
  className = "",
  style,
  children,
  ...rest
}: CardGroupProps) {
  if (!visible) return null;

  const classes = [
    "ui-card-group",
    responsive ? "ui-card-group--responsive" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={ref} className={classes} style={style} {...rest}>
      {children}
    </div>
  );
}
