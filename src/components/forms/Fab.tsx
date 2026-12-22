import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./Button.js";

export type FabProps = ButtonProps & {
  /** Optional text label for an extended pill FAB (alias for children). */
  label?: string;
  /** Position absolutely using `--dx-fab-inset-*` tokens inside a positioned container. */
  floating?: boolean;
};

export function Fab({
  variant = "filled",
  severity = "primary",
  shade = "default",
  size = "lg",
  label,
  floating = false,
  className = "",
  children,
  ...rest
}: FabProps) {
  const content: ReactNode = children ?? label;
  const isExtended = Boolean(content);

  const classes = [
    "dx-fab",
    isExtended ? "dx-fab--extended" : "",
    floating ? "dx-fab--floating" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Button
      variant={variant}
      severity={severity}
      shade={shade}
      size={size}
      className={classes}
      {...(rest as ButtonProps)}
    >
      {content}
    </Button>
  );
}
