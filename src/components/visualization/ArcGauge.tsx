import type { HTMLAttributes, ReactNode } from "react";

export interface ArcGaugeRange {
  from: number;
  to: number;
  color: string;
}

export interface ArcGaugeProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  ranges?: ArcGaugeRange[];
  label?: ReactNode;
  unit?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy - r * Math.sin(angleRad),
  };
}

export function ArcGauge({
  value,
  min = 0,
  max = 100,
  size = 180,
  strokeWidth = 14,
  color,
  ranges,
  label,
  unit = "",
  className = "",
  style,
  ...rest
}: ArcGaugeProps) {
  const clamped = Math.min(Math.max(value, min), max);
  const span = max > min ? max - min : 1;
  const ratio = max > min ? (clamped - min) / span : 0;

  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2 + 8;
  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - ratio);

  const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  const matchedRange = ranges?.find((rg) => clamped >= rg.from && clamped <= rg.to);
  const activeColor = color ?? matchedRange?.color ?? "var(--ui-brand)";

  return (
    <div
      className={`ui-arc-gauge ${className}`.trim()}
      style={{ width: size, ...style }}
      {...rest}
    >
      <svg
        width={size}
        height={size * 0.62}
        viewBox={`0 0 ${size} ${size * 0.62}`}
        role="img"
        aria-label={`Arc gauge ${clamped}${unit}`}
      >
        <path
          d={d}
          fill="none"
          stroke="var(--ui-border-hairline)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {ranges?.map((rg, idx) => {
          const startRatio = Math.max(0, Math.min(1, (rg.from - min) / span));
          const endRatio = Math.max(0, Math.min(1, (rg.to - min) / span));
          if (endRatio <= startRatio) return null;
          const startAngle = Math.PI * (1 - startRatio);
          const endAngle = Math.PI * (1 - endRatio);
          const startPt = polarToCartesian(cx, cy, r, startAngle);
          const endPt = polarToCartesian(cx, cy, r, endAngle);
          const segD = `M ${startPt.x.toFixed(2)} ${startPt.y.toFixed(2)} A ${r} ${r} 0 0 1 ${endPt.x.toFixed(2)} ${endPt.y.toFixed(2)}`;
          return (
            <path
              key={idx}
              d={segD}
              fill="none"
              stroke={rg.color}
              strokeOpacity={0.32}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
            />
          );
        })}
        <path
          d={d}
          fill="none"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={dashOffset}
          className="ui-arc-gauge__progress"
        />
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fill="var(--ui-ink-primary)"
          fontSize={22}
          fontWeight={600}
          fontFamily="var(--ui-font)"
        >
          {Math.round(clamped * 10) / 10}
          {unit}
        </text>
      </svg>
      {label ? <div className="ui-arc-gauge__label">{label}</div> : null}
    </div>
  );
}
