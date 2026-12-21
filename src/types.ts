/**
 * @devstroop/devs-ui — Shared Primitive Design Axes (Radzen Blazor parity)
 *
 * Four orthogonal axes compose cleanly across Button, ButtonGroup,
 * ToggleButton, SplitButton, Badge, Alert, Chip, and ProgressBar:
 * - UiVariant: surface treatment (filled | flat | outlined | text)
 * - UiSeverity: semantic color role (9 Radzen styles)
 * - UiShade: lightness/intensity step within a severity (5 Radzen shades)
 * - UiSize: control size tier (xs | sm | md | lg | xl)
 */

export type UiVariant = "filled" | "flat" | "outlined" | "text";

export type UiSeverity =
  | "primary"
  | "secondary"
  | "base"
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "light"
  | "dark";

export type UiShade = "lighter" | "light" | "default" | "dark" | "darker";

export type UiSize = "xs" | "sm" | "md" | "lg" | "xl";

export type ButtonVariant = UiVariant;

export function resolveButtonAxes(
  variant: UiVariant | undefined,
  severity: UiSeverity | undefined,
  shade: UiShade | undefined,
): { variant: UiVariant; severity: UiSeverity; shade: UiShade } {
  const resolvedShade: UiShade = shade ?? "default";

  if (variant === undefined && severity === undefined) {
    return { variant: "outlined", severity: "base", shade: resolvedShade };
  }
  return {
    variant: variant ?? "filled",
    severity: severity ?? "base",
    shade: resolvedShade,
  };
}
