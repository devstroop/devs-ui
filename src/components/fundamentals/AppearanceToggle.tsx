import type { ReactNode } from "react";
import {
  useColorMode,
  type ColorMode,
  type ResolvedColorMode,
} from "../../theme.js";
import type { ButtonVariant, UiSeverity, UiShade, UiSize } from "../../types.js";
import { Button, type ButtonButtonProps } from "../forms/Button.js";
import { useMediaQuery } from "./MediaQuery.js";

export interface AppearanceToggleProps
  extends Omit<ButtonButtonProps, "children" | "icon" | "endIcon" | "onClick"> {
  /** Controlled color mode (`"light"` | `"dark"` | `"system"`). */
  mode?: ColorMode;
  /** Initial color mode when uncontrolled. Defaults to `"system"`. */
  defaultMode?: ColorMode;
  /** Optional `localStorage` key for persisting uncontrolled mode. */
  storageKey?: string;
  /** Callback fired with the next color mode when toggled. */
  onModeChange?: (nextMode: ResolvedColorMode) => void;
  /** Icon shown when currently in dark mode (clicking switches to light). Defaults to `"light_mode"`. */
  lightIcon?: string | ReactNode;
  /** Icon shown when currently in light mode (clicking switches to dark). Defaults to `"dark_mode"`. */
  darkIcon?: string | ReactNode;
  /** Accessible / visible label when in light mode (switching to dark). */
  lightLabel?: string;
  /** Accessible / visible label when in dark mode (switching to light). */
  darkLabel?: string;
  /** Show the text label next to the icon. Defaults to `false` (icon-only toggle button). */
  showLabel?: boolean;
  /** Surface variant. Defaults to `"text"`. */
  variant?: ButtonVariant;
  /** Semantic color role. Defaults to `"base"`. */
  severity?: UiSeverity;
  /** Intensity shade within the severity. */
  shade?: UiShade;
  /** Button size tier. Defaults to `"md"`. */
  size?: UiSize;
  /** Optional click handler invoked after toggling. */
  onClick?: ButtonButtonProps["onClick"];
}

export function AppearanceToggle({
  mode,
  defaultMode = "system",
  storageKey,
  onModeChange,
  lightIcon = "light_mode",
  darkIcon = "dark_mode",
  lightLabel = "Switch to dark mode",
  darkLabel = "Switch to light mode",
  showLabel = false,
  variant = "text",
  severity = "base",
  shade,
  size = "md",
  className = "",
  onClick,
  "aria-label": ariaLabel,
  title,
  ...rest
}: AppearanceToggleProps) {
  const isControlled = mode !== undefined;
  const uncontrolled = useColorMode({ defaultMode, storageKey, enabled: !isControlled });
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");

  const resolvedMode: ResolvedColorMode = isControlled
    ? mode === "system"
      ? prefersDark
        ? "dark"
        : "light"
      : mode
    : uncontrolled.resolvedMode;

  const isDark = resolvedMode === "dark";
  const nextMode: ResolvedColorMode = isDark ? "light" : "dark";
  const activeIcon = isDark ? lightIcon : darkIcon;
  const activeLabel = isDark ? darkLabel : lightLabel;

  const handleClick: NonNullable<ButtonButtonProps["onClick"]> = (e) => {
    if (!isControlled) {
      uncontrolled.setMode(nextMode);
    }
    onModeChange?.(nextMode);
    onClick?.(e);
  };

  return (
    <Button
      variant={variant}
      severity={severity}
      shade={shade}
      size={size}
      icon={activeIcon}
      iconOnly={!showLabel}
      aria-pressed={isDark}
      aria-label={ariaLabel ?? activeLabel}
      title={title ?? activeLabel}
      className={`ui-appearance-toggle ${className}`.trim()}
      onClick={handleClick}
      {...rest}
    >
      {showLabel ? activeLabel : undefined}
    </Button>
  );
}
