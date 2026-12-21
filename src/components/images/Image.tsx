import type { ImgHTMLAttributes, KeyboardEvent, MouseEvent } from "react";

export interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  rounded?: boolean;
}

export function Image({
  fit = "cover",
  rounded = false,
  className = "",
  style,
  alt = "",
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ...rest
}: ImageProps) {
  const isClickable = Boolean(onClick);

  const handleKeyDown = (e: KeyboardEvent<HTMLImageElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || !onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick(e as unknown as MouseEvent<HTMLImageElement>);
    }
  };

  return (
    <img
      alt={alt}
      role={isClickable ? (role ?? "button") : role}
      tabIndex={isClickable ? (tabIndex ?? 0) : tabIndex}
      onClick={onClick}
      onKeyDown={isClickable ? handleKeyDown : onKeyDown}
      className={`ui-image ui-image--fit-${fit} ${rounded ? "ui-image--rounded" : ""} ${isClickable ? "ui-image--clickable" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
}
