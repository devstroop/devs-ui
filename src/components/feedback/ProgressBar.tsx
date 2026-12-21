import type { HTMLAttributes, ReactNode } from "react";
import type { UiSeverity } from "../../types.js";

export type ProgressBarMode = "determinate" | "indeterminate";
export type ProgressBarSeverity = UiSeverity;

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  min?: number;
  max?: number;
  bufferValue?: number;
  mode?: ProgressBarMode;
  /** Semantic color role (9 Radzen ProgressBarStyle severities). Defaults to `"primary"`. */
  severity?: ProgressBarSeverity;
  unit?: string;
  showValue?: boolean;
  /** Custom content replacing the default value label. */
  template?: ReactNode;
  /** Render nothing when false (Radzen Visible parity). Defaults to `true`. */
  visible?: boolean;
  height?: number;
}

export function ProgressBar({
  value = 0,
  min = 0,
  max = 100,
  bufferValue,
  mode = "determinate",
  severity = "primary",
  unit = "%",
  showValue,
  template,
  visible = true,
  height = 8,
  className = "",
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-valuetext": ariaValueText,
  ...rest
}: ProgressBarProps) {
  if (visible === false) return null;

  const span = max - min;
  const clampedValue = span > 0 ? Math.max(min, Math.min(max, value)) : min;
  const pct =
    span > 0 ? Math.max(0, Math.min(100, ((value - min) / span) * 100)) : 0;
  const bufferPct =
    bufferValue !== undefined && span > 0
      ? Math.max(0, Math.min(100, ((bufferValue - min) / span) * 100))
      : undefined;
  const isIndeterminate = mode === "indeterminate";
  const shouldShowLabel =
    !isIndeterminate && (template !== undefined ? showValue !== false : Boolean(showValue));

  const classes = [
    "ui-progress",
    `ui-tone--${severity}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} style={style} {...rest}>
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-valuetext={ariaValueText}
        aria-valuemin={isIndeterminate ? undefined : min}
        aria-valuemax={isIndeterminate ? undefined : max}
        aria-valuenow={isIndeterminate ? undefined : clampedValue}
        className="ui-progress__track"
        style={{ height }}
      >
        {!isIndeterminate && bufferPct !== undefined ? (
          <div className="ui-progress__buffer" style={{ width: `${bufferPct}%` }} />
        ) : null}
        <div
          className={`ui-progress__fill ${isIndeterminate ? "ui-progress__fill--indeterminate" : ""}`.trim()}
          style={isIndeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
      {shouldShowLabel ? (
        <span className="ui-progress__value">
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
