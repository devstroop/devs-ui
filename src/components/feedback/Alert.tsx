import { useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import type { UiSeverity, UiShade, UiSize, UiVariant } from "../../types.js";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export type AlertSeverity = UiSeverity;
export type AlertVariant = UiVariant;
export type AlertShade = UiShade;
export type AlertSize = UiSize;

const DEFAULT_ICONS: Record<UiSeverity, string> = {
  success: "check_circle",
  danger: "error",
  warning: "warning_amber",
  info: "info",
  primary: "lightbulb",
  secondary: "lightbulb",
  base: "lightbulb",
  light: "lightbulb",
  dark: "lightbulb",
};

const ICON_SIZES: Record<UiSize, number> = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 22,
};

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Semantic color role & default contextual icon (9 Radzen AlertStyle severities). */
  severity?: AlertSeverity;
  /** Surface variant: filled | flat | outlined | text. Defaults to `filled`. */
  variant?: AlertVariant;
  /** Intensity shade within the severity (Radzen Shade parity). Ignored on light/dark. */
  shade?: AlertShade;
  /** Control size tier: xs | sm | md | lg | xl. Defaults to `md`. */
  size?: AlertSize;
  /** Custom Material Symbols icon name or ReactNode (overrides default contextual icon). */
  icon?: string | ReactNode;
  /** Custom CSS color override for the alert icon. */
  iconColor?: string;
  /** Whether to display the leading icon. Defaults to `true` (Radzen ShowIcon parity). */
  showIcon?: boolean;
  /** Optional prominent heading displayed above the message. */
  title?: ReactNode;
  /** Body text (overridden by `children` when provided). */
  text?: string;
  /** Render nothing when false (Radzen Visible parity). Defaults to `true`. */
  visible?: boolean;
  /** Called when visibility changes (e.g. dismissed via the close button). */
  onVisibleChange?: (visible: boolean) => void;
  /** Show a dismiss button in the top-right corner. */
  allowClose?: boolean;
  /** Accessible label for the close button. Defaults to `"Close alert"`. */
  closeAriaLabel?: string;
  /** Called when the close button is clicked. When provided, the parent controls visibility; when omitted, the alert dismisses itself. */
  onClose?: () => void;
  /** Optional React 19 ref forwarded to the alert container. */
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

export function Alert({
  severity = "base",
  variant = "filled",
  shade = "default",
  size = "md",
  icon,
  iconColor,
  showIcon = true,
  title,
  text,
  visible = true,
  onVisibleChange,
  allowClose = false,
  closeAriaLabel = "Close alert",
  onClose,
  className = "",
  style,
  children,
  ref,
  ...rest
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false);
  const [prevVisible, setPrevVisible] = useState(visible);

  if (visible !== prevVisible) {
    setPrevVisible(visible);
    if (visible) {
      setDismissed(false);
    }
  }

  if (visible === false || dismissed) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setDismissed(true);
    }
    onVisibleChange?.(false);
  };

  const unshaded = severity === "light" || severity === "dark";
  const iconSize = ICON_SIZES[size];
  const resolvedIcon = icon !== undefined ? icon : DEFAULT_ICONS[severity];
  const bodyContent = children !== undefined && children !== null ? children : text;

  const classes = [
    "ui-alert",
    `ui-variant--${variant}`,
    `ui-tone--${severity}`,
    !unshaded && shade !== "default" ? `ui-shade--${shade}` : "",
    size !== "md" ? `ui-alert--${size}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={ref}
      role="alert"
      aria-atomic="true"
      className={classes}
      style={style}
      {...rest}
    >
      <div className="ui-alert__lead">
        {showIcon ? (
          <span className="ui-alert__icon" aria-hidden="true">
            {renderIcon(resolvedIcon, {
              size: iconSize,
              color: iconColor,
            })}
          </span>
        ) : null}
        <div className="ui-alert__body">
          {title !== undefined && title !== null && title !== "" ? (
            <strong className="ui-alert__title">{title}</strong>
          ) : null}
          {bodyContent !== undefined && bodyContent !== null ? (
            <div className="ui-alert__content">{bodyContent}</div>
          ) : null}
        </div>
      </div>
      {allowClose ? (
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeAriaLabel}
          className="ui-alert__close"
        >
          <Icon name="close" size={size === "xs" ? 12 : 14} />
        </button>
      ) : null}
    </div>
  );
}
