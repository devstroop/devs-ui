import { useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import {
  resolveButtonAxes,
  type ButtonVariant,
  type UiSeverity,
  type UiShade,
  type UiSize,
  type UiVariant,
} from "../../types.js";
import { renderIcon } from "../fundamentals/Icon.js";
import { useButtonGroup } from "./ButtonGroupContext.js";

export interface ToggleButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "ref"> {
  /** Controlled pressed state. Omit to use uncontrolled mode with `defaultPressed`. */
  pressed?: boolean;
  /** Initial pressed state when uncontrolled (default `false`). */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Shorthand text label (Radzen `Text` parity; falls back to `children`). */
  text?: string;
  size?: UiSize;
  variant?: ButtonVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  /** Surface variant applied when pressed (Radzen `ToggleVariant` parity). */
  toggleVariant?: UiVariant;
  /** Semantic color role applied when pressed (Radzen `ToggleButtonStyle` parity). */
  toggleSeverity?: UiSeverity;
  /** Shade applied when pressed (Radzen `ToggleShade` parity; defaults to `"darker"` on colored severities). */
  toggleShade?: UiShade;
  /** Icon displayed when unpressed (and when pressed unless `toggleIcon` is set). */
  icon?: string | ReactNode;
  /** Icon swapped in automatically when pressed (Radzen `ToggleIcon` parity). */
  toggleIcon?: string | ReactNode;
  /** Optional color override for the icon. */
  iconColor?: string;
  endIcon?: string | ReactNode;
  iconOnly?: boolean;
  fullWidth?: boolean;
  visible?: boolean;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

const ICON_SIZES: Record<UiSize, number> = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 22,
};

export function ToggleButton({
  pressed,
  defaultPressed = false,
  onPressedChange,
  text,
  size,
  variant,
  severity,
  shade,
  toggleVariant,
  toggleSeverity,
  toggleShade,
  icon,
  toggleIcon,
  iconColor,
  endIcon,
  iconOnly,
  fullWidth = false,
  visible = true,
  disabled,
  className = "",
  onClick,
  ref,
  children,
  ...rest
}: ToggleButtonProps) {
  const [internalPressed, setInternalPressed] = useState(defaultPressed);
  const group = useButtonGroup();

  if (!visible) return null;

  const isControlled = pressed !== undefined;
  const isPressed = isControlled ? pressed : internalPressed;

  const effectiveSize: UiSize = size ?? group?.size ?? "md";
  const effectiveDisabled = Boolean(disabled || group?.disabled);

  const baseVariant = variant ?? group?.variant;
  const baseSeverity = severity ?? group?.severity;
  const baseShade = shade ?? group?.shade;
  const baseAxes = resolveButtonAxes(baseVariant, baseSeverity, baseShade);

  const hasExplicitToggleAxis = Boolean(toggleVariant || toggleSeverity || toggleShade);
  const isDefaultOutlinedBase =
    baseAxes.variant === "outlined" && baseAxes.severity === "base" && !hasExplicitToggleAxis;

  const activeVariant: ButtonVariant | undefined = isPressed
    ? toggleVariant ?? baseVariant
    : baseVariant;
  const activeSeverity: UiSeverity | undefined = isPressed
    ? toggleSeverity ?? baseSeverity
    : baseSeverity;
  const pressedAxes = resolveButtonAxes(
    toggleVariant ?? baseVariant,
    toggleSeverity ?? baseSeverity,
    toggleShade ?? baseShade,
  );
  const isPressedColored =
    pressedAxes.severity !== "base" &&
    pressedAxes.severity !== "light" &&
    pressedAxes.severity !== "dark";
  const activeShade: UiShade | undefined = isPressed
    ? toggleShade ??
      (toggleVariant || toggleSeverity
        ? isPressedColored
          ? "darker"
          : "default"
        : isDefaultOutlinedBase
          ? baseShade
          : "darker")
    : baseShade;

  const axes = resolveButtonAxes(activeVariant, activeSeverity, activeShade);
  const unshaded = axes.severity === "light" || axes.severity === "dark";
  const useDefaultActiveHighlight = isPressed && isDefaultOutlinedBase;

  const currentIcon = isPressed && toggleIcon !== undefined ? toggleIcon : icon;
  const content = children ?? text;
  const isIconOnly = iconOnly ?? (!content && Boolean(currentIcon));
  const iconSize = ICON_SIZES[effectiveSize];
  const iconStyle = iconColor ? { color: iconColor } : undefined;

  const classes = [
    "ui-btn",
    `ui-variant--${axes.variant}`,
    `ui-tone--${axes.severity}`,
    !unshaded && axes.shade !== "default" ? `ui-shade--${axes.shade}` : "",
    useDefaultActiveHighlight ? "ui-btn--active" : "",
    effectiveSize !== "md" ? `ui-btn--${effectiveSize}` : "",
    isIconOnly ? "ui-btn--icon" : "",
    fullWidth ? "ui-btn--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type="button"
      disabled={effectiveDisabled}
      aria-pressed={isPressed}
      data-state={isPressed ? "on" : "off"}
      className={classes}
      onClick={(e) => {
        if (effectiveDisabled) return;
        const next = !isPressed;
        if (!isControlled) setInternalPressed(next);
        onPressedChange?.(next);
        onClick?.(e);
      }}
      {...rest}
    >
      {renderIcon(currentIcon, { size: iconSize, style: iconStyle })}
      {content}
      {renderIcon(endIcon, { size: iconSize, style: iconStyle })}
    </button>
  );
}
