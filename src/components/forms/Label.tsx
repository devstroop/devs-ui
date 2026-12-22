import { forwardRef, type LabelHTMLAttributes, type ReactNode } from "react";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  text?: ReactNode;
  textStyle?: string;
  muted?: boolean;
  required?: boolean;
  visible?: boolean;
  children?: ReactNode;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  {
    text,
    textStyle,
    muted = false,
    required = false,
    visible = true,
    className = "",
    style,
    children,
    ...rest
  },
  ref,
) {
  if (!visible) return null;

  const content = children ?? text;
  const classes = [
    "dx-label",
    muted ? "dx-label--muted" : "",
    textStyle ? `dx-text--${textStyle}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label ref={ref} className={classes} style={style} {...rest}>
      <span>{content}</span>
      {required ? (
        <span aria-hidden="true" className="dx-label__required">
          *
        </span>
      ) : null}
    </label>
  );
});

Label.displayName = "Label";
