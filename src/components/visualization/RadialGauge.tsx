import type { HTMLAttributes, ReactNode } from "react";

export interface RadialGaugeRange {
  from: number;
  to: number;
  color: string;
}

export interface RadialGaugePointer {
  value: number;
  color?: string;
  length?: number;
  width?: number;
  shape?: "line" | "needle";
}

export interface RadialGaugeProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  min?: number;
  max?: number;
  size?: number;
  ranges?: RadialGaugeRange[];
  label?: ReactNode;
  unit?: string;
  startAngle?: number;
  endAngle?: number;
  showTicks?: boolean;
  tickStep?: number;
  tickPosition?: "inner" | "outer";
  formatValue?: (value: number) => string;
  pointers?: RadialGaugePointer[];
  pointerColor?: string;
  pointerLength?: number;
  pointerWidth?: number;
  centerContent?: ReactNode;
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
  startAngle = -120,
  endAngle = 120,
  showTicks = false,
  tickStep,
  tickPosition = "inner",
  formatValue,
  pointers,
  pointerColor = "var(--dx-ink-primary)",
  pointerLength,
  pointerWidth = 2.5,
  centerContent,
  className = "",
  style,
  ...rest
}: RadialGaugeProps) {
  const clamped = Math.min(Math.max(value, min), max);
  const span = max > min ? max - min : 1;
  const sweep = Math.max(10, endAngle - startAngle);

  const cx = size / 2;
  const cy = size / 2;
  const r = size * (showTicks && tickPosition === "outer" ? 0.34 : 0.4);
  const strokeWidth = 10;

  const angleFor = (v: number) =>
    startAngle + ((Math.min(Math.max(v, min), max) - min) / span) * sweep;

  const needleAngle = angleFor(clamped);
  const allPointers: RadialGaugePointer[] =
    pointers && pointers.length > 0
      ? pointers
      : [{ value: clamped, color: pointerColor, length: pointerLength, width: pointerWidth, shape: "line" }];

  const formatted = formatValue
    ? formatValue(clamped)
    : `${Math.round(clamped * 10) / 10}${unit}`;

  const ticks: number[] = [];
  if (showTicks) {
    const step = tickStep && tickStep > 0 ? tickStep : span / 5;
    for (let v = min; v <= max + step * 0.001 && ticks.length <= 24; v += step) {
      ticks.push(Number(v.toFixed(4)));
    }
  }

  return (
    <div
      className={`dx-radial-gauge ${className}`.trim()}
      style={{ width: size, position: "relative", ...style }}
      {...rest}
    >
      <svg
        width={size}
        height={size * 0.86}
        viewBox={`0 0 ${size} ${size * 0.86}`}
        role="img"
        aria-label={`Radial gauge ${formatted}`}
      >
        <path
          d={describeArc(cx, cy, r, startAngle, endAngle)}
          fill="none"
          stroke="var(--dx-border-hairline)"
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
            stroke="var(--dx-brand)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}

        {ticks.map((tv) => {
          const ang = angleFor(tv);
          const isOuter = tickPosition === "outer";
          const rStart = isOuter ? r + strokeWidth / 2 + 2 : r - strokeWidth / 2 - 2;
          const rEnd = isOuter ? rStart + 5 : rStart - 5;
          const rLbl = isOuter ? rEnd + 10 : rEnd - 9;
          const p0 = polarToCartesian(cx, cy, rStart, ang);
          const p1 = polarToCartesian(cx, cy, rEnd, ang);
          const pl = polarToCartesian(cx, cy, rLbl, ang);
          return (
            <g key={tv}>
              <line
                x1={p0.x}
                y1={p0.y}
                x2={p1.x}
                y2={p1.y}
                stroke="var(--dx-ink-muted)"
                strokeWidth={1}
              />
              <text
                x={pl.x}
                y={pl.y + 3}
                textAnchor="middle"
                fill="var(--dx-ink-muted)"
                fontSize={8.5}
                fontFamily="var(--dx-mono)"
              >
                {formatValue ? formatValue(tv) : tv}
              </text>
            </g>
          );
        })}

        {allPointers.map((ptr, idx) => {
          const ang = angleFor(ptr.value);
          const len = ptr.length ?? r - 12;
          const pColor = ptr.color ?? pointerColor;
          const pWidth = ptr.width ?? pointerWidth;
          const tip = polarToCartesian(cx, cy, len, ang);
          if (ptr.shape === "needle") {
            const left = polarToCartesian(cx, cy, Math.max(4, pWidth * 1.8), ang - 90);
            const right = polarToCartesian(cx, cy, Math.max(4, pWidth * 1.8), ang + 90);
            return (
              <polygon
                key={idx}
                points={`${left.x.toFixed(1)},${left.y.toFixed(1)} ${tip.x.toFixed(1)},${tip.y.toFixed(1)} ${right.x.toFixed(1)},${right.y.toFixed(1)}`}
                fill={pColor}
              />
            );
          }
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={tip.x}
              y2={tip.y}
              stroke={pColor}
              strokeWidth={pWidth}
              strokeLinecap="round"
            />
          );
        })}
        <circle cx={cx} cy={cy} r={5} fill="var(--dx-ink-primary)" />

        {centerContent === undefined ? (
          <text
            x={cx}
            y={cy + r * 0.62}
            textAnchor="middle"
            fill="var(--dx-ink-primary)"
            fontSize={18}
            fontWeight={600}
            fontFamily="var(--dx-font)"
          >
            {formatted}
          </text>
        ) : null}
      </svg>
      {centerContent !== undefined ? (
        <div
          className="dx-radial-gauge__center"
          style={{
            position: "absolute",
            insetInlineStart: 0,
            insetInlineEnd: 0,
            top: size * 0.62,
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          {centerContent}
        </div>
      ) : null}
      {label ? <div className="dx-radial-gauge__label">{label}</div> : null}
    </div>
  );
}
