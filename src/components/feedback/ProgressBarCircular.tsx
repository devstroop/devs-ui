import type { HTMLAttributes } from "react";

export interface ProgressBarCircularProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showValue?: boolean;
  indeterminate?: boolean;
}

export function ProgressBarCircular({
  value = 0,
  max = 100,
  size = 44,
  strokeWidth = 4,
  showValue = true,
  indeterminate = false,
  className = "",
  style,
  ...rest
}: ProgressBarCircularProps) {
  const clampedValue = max > 0 ? Math.max(0, Math.min(max, value)) : 0;
  const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  const safeSize = Math.max(1, size);
  const r = Math.max(0.5, (safeSize - strokeWidth) / 2);
  const circ = 2 * Math.PI * r;
  const offset = indeterminate ? circ * 0.72 : circ - (pct / 100) * circ;

  return (
    <div
      role="progressbar"
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : max}
      aria-valuenow={indeterminate ? undefined : clampedValue}
      className={`ui-progress-circular ${className}`.trim()}
      style={{ width: safeSize, height: safeSize, ...style }}
      {...rest}
    >
      <svg
        width={safeSize}
        height={safeSize}
        className={indeterminate ? "ui-spinner" : "ui-progress-circular__svg"}
      >
        <circle
          cx={safeSize / 2}
          cy={safeSize / 2}
          r={r}
          fill="none"
          stroke="var(--ui-surface-band)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={safeSize / 2}
          cy={safeSize / 2}
          r={r}
          fill="none"
          stroke="var(--ui-brand)"
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      {showValue && !indeterminate ? (
        <span className="ui-progress-circular__label">{Math.round(pct)}%</span>
      ) : null}
    </div>
  );
}
