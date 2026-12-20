import type { HTMLAttributes } from "react";

export type ProgressBarMode = "determinate" | "indeterminate";

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  min?: number;
  max?: number;
  bufferValue?: number;
  mode?: ProgressBarMode;
  unit?: string;
  showValue?: boolean;
  height?: number;
}

export function ProgressBar({
  value = 0,
  min = 0,
  max = 100,
  bufferValue,
  mode = "determinate",
  unit = "%",
  showValue = false,
  height = 8,
  className = "",
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-valuetext": ariaValueText,
  ...rest
}: ProgressBarProps) {
  const span = max - min;
  const clampedValue = span > 0 ? Math.max(min, Math.min(max, value)) : min;
  const pct =
    span > 0 ? Math.max(0, Math.min(100, ((value - min) / span) * 100)) : 0;
  const bufferPct =
    bufferValue !== undefined && span > 0
      ? Math.max(0, Math.min(100, ((bufferValue - min) / span) * 100))
      : undefined;
  const isIndeterminate = mode === "indeterminate";

  return (
    <div className={`ui-progress ${className}`.trim()} style={style} {...rest}>
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-valuetext={ariaValueText}
        aria-valuemin={min}
        aria-valuemax={max}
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
      {showValue && !isIndeterminate ? (
        <span className="ui-progress__value">
          {unit === "%" ? `${Math.round(pct)}%` : `${clampedValue}${unit}`}
        </span>
      ) : null}
    </div>
  );
}
