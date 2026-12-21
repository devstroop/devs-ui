import type { HTMLAttributes, ReactNode } from "react";
import type { ProgressBarMode, ProgressBarSeverity } from "./ProgressBar.js";

export type ProgressBarCircularSize = "xs" | "sm" | "md" | "lg";

const SIZE_PRESETS: Record<ProgressBarCircularSize, { px: number; stroke: number }> = {
  xs: { px: 24, stroke: 3 },
  sm: { px: 32, stroke: 3 },
  md: { px: 44, stroke: 4 },
  lg: { px: 64, stroke: 5 },
};

export interface ProgressBarCircularProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  min?: number;
  max?: number;
  bufferValue?: number;
  mode?: ProgressBarMode;
  /** Semantic color role (9 Radzen ProgressBarStyle severities). Defaults to `"primary"`. */
  severity?: ProgressBarSeverity;
  unit?: string;
  /** Named size preset ("xs" | "sm" | "md" | "lg") or diameter in px. Defaults to `"md"` (44px). */
  size?: ProgressBarCircularSize | number;
  strokeWidth?: number;
  showValue?: boolean;
  /** Custom content replacing the default value label. */
  template?: ReactNode;
  /** Render nothing when false (Radzen Visible parity). Defaults to `true`. */
  visible?: boolean;
  indeterminate?: boolean;
}

export function ProgressBarCircular({
  value = 0,
  min = 0,
  max = 100,
  bufferValue,
  mode,
  severity = "primary",
  unit = "%",
  size = "md",
  strokeWidth,
  showValue = true,
  template,
  visible = true,
  indeterminate = false,
  className = "",
  style,
  ...rest
}: ProgressBarCircularProps) {
  if (visible === false) return null;

  const isIndeterminate = mode === "indeterminate" || Boolean(indeterminate);
  const span = max - min;
  const clampedValue = span > 0 ? Math.max(min, Math.min(max, value)) : min;
  const pct =
    span > 0 ? Math.max(0, Math.min(100, ((value - min) / span) * 100)) : 0;
  const bufferPct =
    bufferValue !== undefined && span > 0
      ? Math.max(0, Math.min(100, ((bufferValue - min) / span) * 100))
      : undefined;

  const resolvedPx = typeof size === "number" ? size : SIZE_PRESETS[size].px;
  const resolvedStroke =
    strokeWidth ?? (typeof size === "number" ? 4 : SIZE_PRESETS[size].stroke);

  const safeSize = Math.max(1, resolvedPx);
  const r = Math.max(0.5, (safeSize - resolvedStroke) / 2);
  const circ = 2 * Math.PI * r;
  const offset = isIndeterminate ? circ * 0.72 : circ - (pct / 100) * circ;
  const bufferOffset =
    bufferPct !== undefined ? circ - (bufferPct / 100) * circ : undefined;

  const classes = [
    "ui-progress-circular",
    `ui-tone--${severity}`,
    typeof size === "string" ? `ui-progress-circular--${size}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role="progressbar"
      aria-valuemin={isIndeterminate ? undefined : min}
      aria-valuemax={isIndeterminate ? undefined : max}
      aria-valuenow={isIndeterminate ? undefined : clampedValue}
      className={classes}
      style={{ width: safeSize, height: safeSize, ...style }}
      {...rest}
    >
      <svg
        width={safeSize}
        height={safeSize}
        className={isIndeterminate ? "ui-spinner" : "ui-progress-circular__svg"}
      >
        <circle
          cx={safeSize / 2}
          cy={safeSize / 2}
          r={r}
          fill="none"
          className="ui-progress-circular__track"
          strokeWidth={resolvedStroke}
        />
        {!isIndeterminate && bufferOffset !== undefined ? (
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={r}
            fill="none"
            className="ui-progress-circular__buffer"
            strokeWidth={resolvedStroke}
            strokeDasharray={circ}
            strokeDashoffset={bufferOffset}
            strokeLinecap="round"
          />
        ) : null}
        <circle
          cx={safeSize / 2}
          cy={safeSize / 2}
          r={r}
          fill="none"
          className="ui-progress-circular__fill"
          strokeWidth={resolvedStroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      {showValue && !isIndeterminate ? (
        <span className="ui-progress-circular__label">
          {template !== undefined
            ? template
            : unit === "%"
              ? `${Math.round(pct)}%`
              : `${clampedValue}${unit}`}
        </span>
      ) : null}
    </div>
  );
}
