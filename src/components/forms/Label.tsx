import type { LabelHTMLAttributes, ReactNode } from "react";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  children: ReactNode;
}

export function Label({
  required = false,
  className = "",
  style,
  children,
  ...rest
}: LabelProps) {
  return (
    <label className={`ui-label ${className}`.trim()} style={style} {...rest}>
      <span>{children}</span>
      {required ? (
        <span aria-hidden="true" className="ui-label__required">
          *
        </span>
      ) : null}
    </label>
  );
}
