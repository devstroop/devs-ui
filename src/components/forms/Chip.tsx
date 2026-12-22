import type {
  HTMLAttributes,
  KeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  Ref,
} from "react";
import type { UiSeverity, UiShade, UiVariant } from "../../types.js";
import { Icon } from "../fundamentals/Icon.js";

export type ChipSize = "xs" | "sm" | "md";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  label?: ReactNode;
  variant?: UiVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  size?: ChipSize;
  icon?: string | ReactNode;
  selected?: boolean;
  disabled?: boolean;
  removable?: boolean;
  removeChipTitle?: string;
  onRemove?: () => void;
  visible?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

const ICON_SIZES: Record<ChipSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
};

const REMOVE_ICON_SIZES: Record<ChipSize, number> = {
  xs: 10,
  sm: 12,
  md: 13,
};

export function Chip({
  label,
  children,
  variant = "filled",
  severity = "base",
  shade = "default",
  size = "md",
  icon,
  selected = false,
  disabled = false,
  removable,
  removeChipTitle = "Remove",
  onRemove,
  onClick,
  onKeyDown,
  visible = true,
  ref,
  className = "",
  style,
  role,
  tabIndex,
  "aria-description": ariaDescription,
  ...rest
}: ChipProps) {
  if (!visible) return null;

  const isRemovable = Boolean(onRemove) && removable !== false;
  const interactive = Boolean(onClick) && !disabled;
  const focusable = interactive || (isRemovable && !disabled);
  const content = children ?? label;

  const classes = [
    "dx-chip",
    `dx-tone--${severity}`,
    `dx-variant--${variant}`,
    shade !== "default" ? `dx-shade--${shade}` : "",
    size !== "md" ? `dx-chip--${size}` : "",
    selected ? "dx-chip--selected" : "",
    interactive ? "dx-chip--clickable" : "",
    disabled ? "dx-chip--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;

    if (
      interactive &&
      (e.key === "Enter" || e.key === " ") &&
      e.target === e.currentTarget
    ) {
      e.preventDefault();
      onClick?.(e as unknown as ReactMouseEvent<HTMLSpanElement>);
    } else if (
      isRemovable &&
      onRemove &&
      (e.key === "Delete" || e.key === "Backspace") &&
      e.target === e.currentTarget
    ) {
      e.preventDefault();
      onRemove();
    }
  };

  return (
    <span
      ref={ref}
      role={role ?? (interactive ? "button" : undefined)}
      tabIndex={tabIndex ?? (focusable ? 0 : undefined)}
      aria-pressed={role === undefined && interactive ? selected : undefined}
      aria-description={
        ariaDescription ??
        (isRemovable && onRemove && !disabled
          ? `${removeChipTitle} with Delete or Backspace`
          : undefined)
      }
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      className={classes}
      style={style}
      {...rest}
    >
      {icon !== undefined && icon !== null ? (
        typeof icon === "string" ? (
          <Icon name={icon} size={ICON_SIZES[size]} className="dx-chip__icon" />
        ) : (
          <span className="dx-chip__icon">{icon}</span>
        )
      ) : null}
      {content !== undefined && content !== null ? (
        <span className="dx-chip__label">{content}</span>
      ) : null}
      {isRemovable ? (
        <span
          className="dx-chip__remove"
          title={removeChipTitle}
          aria-hidden="true"
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onRemove?.();
          }}
        >
          <Icon name="close" size={REMOVE_ICON_SIZES[size]} />
        </span>
      ) : null}
    </span>
  );
}
