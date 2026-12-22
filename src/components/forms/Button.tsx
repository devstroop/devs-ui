import {
  Children,
  isValidElement,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import {
  resolveButtonAxes,
  type ButtonVariant,
  type UiSeverity,
  type UiShade,
  type UiSize,
} from "../../types.js";
import { renderIcon } from "../fundamentals/Icon.js";
import { useButtonGroup } from "./ButtonGroupContext.js";

export type { ButtonVariant, UiSeverity as ButtonSeverity, UiShade as ButtonShade, UiSize as ButtonSize };

export interface ButtonBaseProps {
  /** Surface variant: filled | flat | outlined | text. */
  variant?: ButtonVariant;
  /** Semantic color role (Radzen ButtonStyle parity). */
  severity?: UiSeverity;
  /** Intensity shade within the severity (Radzen Shade parity). Ignored on light/dark. */
  shade?: UiShade;
  /** Control size tier: xs | sm | md | lg | xl. */
  size?: UiSize;
  /** Stretch button to 100% of its container width. */
  fullWidth?: boolean;
  /** Render as a square icon-only button. Auto-detected when only an icon is provided. */
  iconOnly?: boolean;
  /** Displays a loading spinner and disables interaction. */
  isBusy?: boolean;
  /** Replacement label shown while `isBusy` is true. */
  busyText?: string;
  /** Leading Material Symbols name or custom ReactNode. */
  icon?: string | ReactNode;
  /** Trailing Material Symbols name or custom ReactNode. */
  endIcon?: string | ReactNode;
  /** Optional CSS color override for the leading/trailing icon. */
  iconColor?: string;
  /** Render nothing when false (Radzen Visible parity). Defaults to true. */
  visible?: boolean;
  /** Optional React 19 ref forwarded to the underlying `<button>` or `<a>`. */
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

export interface ButtonButtonProps
  extends ButtonBaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "ref"> {
  href?: undefined;
}

export interface ButtonAnchorProps
  extends ButtonBaseProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "ref"> {
  /** Renders an `<a>` styled as a button (navigation CTAs). */
  href: string;
  /** Anchors use `aria-disabled` + click suppression (no native disabled attribute). */
  disabled?: boolean;
}

export type ButtonProps = ButtonButtonProps | ButtonAnchorProps;

const ICON_SIZES: Record<UiSize, number> = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 22,
};

function hasVisibleChildren(children: ReactNode): boolean {
  return Children.toArray(children).some(
    (child) =>
      child !== null &&
      child !== undefined &&
      typeof child !== "boolean" &&
      (typeof child !== "string" || child.trim() !== ""),
  );
}

export function Button(props: ButtonProps) {
  const group = useButtonGroup();
  const {
    variant,
    severity,
    shade,
    size,
    fullWidth = false,
    iconOnly = false,
    isBusy = false,
    busyText,
    disabled,
    icon,
    endIcon,
    iconColor,
    visible = true,
    className = "",
    children,
    ref,
    href,
    ...rest
  } = props;

  if (visible === false) return null;

  const effectiveVariant = variant ?? group?.variant;
  const effectiveSeverity = severity ?? group?.severity;
  const effectiveShade = shade ?? group?.shade;
  const effectiveSize: UiSize = size ?? group?.size ?? "md";
  const effectiveDisabled = Boolean(disabled || isBusy || group?.disabled);

  const axes = resolveButtonAxes(effectiveVariant, effectiveSeverity, effectiveShade);
  const unshaded = axes.severity === "light" || axes.severity === "dark";

  const childArray = Children.toArray(children);
  const singleElementOnly =
    !icon &&
    !endIcon &&
    childArray.length === 1 &&
    isValidElement(childArray[0]) &&
    Boolean(rest["aria-label"]);

  const isIconOnly =
    iconOnly ||
    ((Boolean(icon) || Boolean(endIcon)) && !hasVisibleChildren(children)) ||
    singleElementOnly;

  const iconSize = ICON_SIZES[effectiveSize];
  const iconStyle = iconColor ? { color: iconColor } : undefined;

  const classes = [
    "dx-btn",
    `dx-variant--${axes.variant}`,
    `dx-tone--${axes.severity}`,
    !unshaded && axes.shade !== "default" ? `dx-shade--${axes.shade}` : "",
    effectiveSize !== "md" ? `dx-btn--${effectiveSize}` : "",
    isIconOnly ? "dx-btn--icon" : "",
    fullWidth ? "dx-btn--full" : "",
    isBusy ? "dx-btn--busy" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {isBusy ? (
        <span className="dx-btn__spinner dx-spinner" aria-hidden="true" />
      ) : (
        renderIcon(icon, { size: iconSize, style: iconStyle })
      )}
      {isBusy && busyText !== undefined ? busyText : children}
      {!isBusy ? renderIcon(endIcon, { size: iconSize, style: iconStyle }) : null}
    </>
  );

  if (href !== undefined) {
    const { onClick, ...anchorRest } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
      href?: string;
    };
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        href={href}
        aria-disabled={effectiveDisabled || undefined}
        aria-busy={isBusy || undefined}
        tabIndex={effectiveDisabled ? -1 : anchorRest.tabIndex}
        className={classes}
        onClick={(e) => {
          if (effectiveDisabled) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        {...anchorRest}
      >
        {content}
      </a>
    );
  }

  const { type = "button", ...buttonRest } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      disabled={effectiveDisabled}
      aria-busy={isBusy || undefined}
      className={classes}
      {...buttonRest}
    >
      {content}
    </button>
  );
}
