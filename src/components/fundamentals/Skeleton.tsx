import type { HTMLAttributes } from "react";

export type SkeletonVariant = "text" | "circular" | "rectangular" | "rounded";
export type SkeletonAnimation = "wave" | "pulse" | "none";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  animation?: SkeletonAnimation;
  width?: number | string;
  height?: number | string;
}

export function Skeleton({
  variant = "text",
  animation = "pulse",
  width,
  height,
  className = "",
  style,
  ...rest
}: SkeletonProps) {
  const mergedStyle =
    width !== undefined || height !== undefined || style
      ? {
          ...(width !== undefined ? { width } : {}),
          ...(height !== undefined ? { height } : {}),
          ...style,
        }
      : undefined;

  return (
    <div
      aria-hidden="true"
      className={`dx-skeleton dx-skeleton--${variant} dx-skeleton--${animation} ${className}`.trim()}
      style={mergedStyle}
      {...rest}
    />
  );
}
