import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export type IconVariant = "inherit" | "primary" | "muted" | "brand" | "ok" | "warn" | "err";
export type IconSize = "sm" | "md" | "lg" | number | string;
export type IconWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700;
export type IconStyle = "outlined" | "rounded" | "sharp";

export interface IconProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Material Symbols snake_case ligature name (e.g. "home", "settings", "check_circle"). */
  name: string;
  size?: IconSize;
  variant?: IconVariant;
  /**
   * Material Symbols font style variant (`outlined` | `rounded` | `sharp`). Defaults to `"outlined"`.
   * Note: Only `"Material Symbols Outlined"` is bundled by `@devstroop/devs-ui`; load
   * `"Material Symbols Rounded"` or `"Material Symbols Sharp"` in your host app to use those styles
   * (otherwise they gracefully fall back to Outlined).
   */
  iconStyle?: IconStyle;
  /** Custom foreground color override. */
  color?: string;
  /** Render the filled variation (FILL = 1). */
  filled?: boolean;
  /** Variable font stroke weight (100-700). */
  weight?: IconWeight;
  /** Variable font grade (-25 to 200). */
  grade?: number;
  /** Variable font optical size (20, 24, 40, 48). */
  opticalSize?: number;
  /** Accessible label. When omitted, the icon is treated as decorative (`aria-hidden="true"`). */
  label?: string;
}

export function Icon({
  name,
  size,
  variant = "inherit",
  iconStyle = "outlined",
  color,
  filled = false,
  weight,
  grade,
  opticalSize,
  label,
  className = "",
  style,
  ...rest
}: IconProps) {
  const classes = ["ui-icon", "notranslate"];
  if (size === "sm" || size === "md" || size === "lg") {
    classes.push(`ui-icon--${size}`);
  }
  if (iconStyle && iconStyle !== "outlined") {
    classes.push(`ui-icon--${iconStyle}`);
  }
  if (filled) {
    classes.push("ui-icon--filled");
  }
  if (variant && variant !== "inherit") {
    classes.push(`ui-icon--${variant}`);
  }
  if (className) {
    classes.push(className);
  }

  const inlineStyle: CSSProperties & Record<string, string | number | undefined> = {
    ...style,
  };

  if (typeof size === "number") {
    inlineStyle.fontSize = `${size}px`;
  } else if (typeof size === "string" && size !== "sm" && size !== "md" && size !== "lg") {
    inlineStyle.fontSize = size;
  }

  if (color) {
    inlineStyle.color = color;
  }
  if (filled) {
    inlineStyle["--ui-icon-fill"] = 1;
  }
  if (weight !== undefined) {
    inlineStyle["--ui-icon-weight"] = weight;
  }
  if (grade !== undefined) {
    inlineStyle["--ui-icon-grade"] = grade;
  }
  if (opticalSize !== undefined) {
    inlineStyle["--ui-icon-opsz"] = opticalSize;
  }

  const effectiveLabel = label ?? rest["aria-label"];

  return (
    <span
      {...rest}
      className={classes.join(" ")}
      style={inlineStyle}
      role={effectiveLabel ? "img" : undefined}
      aria-label={effectiveLabel}
      aria-hidden={effectiveLabel ? undefined : true}
    >
      {name}
    </span>
  );
}

/**
 * Helper for component icon slots: accepts either a Material Symbols name string
 * (rendered via `<Icon />`) or a custom `ReactNode`.
 */
export function renderIcon(
  icon?: string | ReactNode,
  props?: Partial<Omit<IconProps, "name">>,
): ReactNode {
  if (icon === undefined || icon === null || icon === false) return null;
  if (typeof icon === "string") {
    return <Icon {...props} name={icon} />;
  }
  return icon;
}
