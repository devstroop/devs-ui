import type { HTMLAttributes, ReactNode } from "react";

export interface RadialGaugeRange {
  from: number;
  to: number;
  color: string;
}

export interface RadialGaugeProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  ranges?: RadialGaugeRange[];
  label?: ReactNode;
  unit?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function RadialGauge({
  value,
  min = 0,
  max = 100,
  size = 180,
  ranges,
  label,
  unit = "",
  className = "",
  style,
  ...rest
}: RadialGaugeProps) {
  const clamped = Math.min(Math.max(value, min), max);
  const span = max > min ? max - min : 1;
  const ratio = max > min ? (clamped - min) / span : 0;

  const startAngle = -120;
  const endAngle = 120;
  const sweep = endAngle - startAngle;
  const needleAngle = startAngle + ratio * sweep;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.4;
  const strokeWidth = 10;

  const angleFor = (v: number) =>
    startAngle + ((Math.min(Math.max(v, min), max) - min) / span) * sweep;

  const tip = polarToCartesian(cx, cy, r - 12, needleAngle);

  return (
    <div
      className={`ui-radial-gauge ${className}`.trim()}
      style={{ width: size, ...style }}
      {...rest}
    >
      <svg
        width={size}
        height={size * 0.82}
        viewBox={`0 0 ${size} ${size * 0.82}`}
        role="img"
        aria-label={`Radial gauge ${clamped}${unit}`}
      >
        <path
          d={describeArc(cx, cy, r, startAngle, endAngle)}
          fill="none"
          stroke="var(--ui-border-hairline)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {ranges && ranges.length > 0 ? (
          ranges.map((rng, idx) => (
            <path
              key={idx}
              d={describeArc(cx, cy, r, angleFor(rng.from), angleFor(rng.to))}
              fill="none"
              stroke={rng.color}
              strokeWidth={strokeWidth}
            />
          ))
        ) : (
          <path
            d={describeArc(cx, cy, r, startAngle, needleAngle)}
            fill="none"
            stroke="var(--ui-brand)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}

        <line
          x1={cx}
          y1={cy}
          x2={tip.x}
          y2={tip.y}
          stroke="var(--ui-ink-primary)"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r={5} fill="var(--ui-ink-primary)" />

        <text
          x={cx}
          y={cy + r * 0.62}
          textAnchor="middle"
          fill="var(--ui-ink-primary)"
          fontSize={18}
          fontWeight={600}
          fontFamily="var(--ui-font)"
        >
          {Math.round(clamped * 10) / 10}
          {unit}
        </text>
      </svg>
      {label ? <div className="ui-radial-gauge__label">{label}</div> : null}
    </div>
  );
}
