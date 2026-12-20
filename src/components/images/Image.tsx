import type { ImgHTMLAttributes } from "react";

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
  ...rest
}: ImageProps) {
  return (
    <img
      alt={alt}
      className={`ui-image ui-image--fit-${fit} ${rounded ? "ui-image--rounded" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
}
