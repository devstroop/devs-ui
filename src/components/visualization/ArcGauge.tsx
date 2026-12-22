import { useState, type HTMLAttributes, type ReactNode } from "react";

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
  /** Sweep start angle in degrees (0° is 12 o'clock, negative is left). Default: -90. */
  startAngle?: number;
  /** Sweep end angle in degrees (0° is 12 o'clock, positive is right). Default: 90. */
  endAngle?: number;
  showTicks?: boolean;
  tickStep?: number;
  formatValue?: (value: number) => string;
  centerContent?: ReactNode;
  showTooltip?: boolean;
  animated?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const sweep = endAngle - startAngle;
  if (sweep <= 0) return "";
  const safeEnd = sweep >= 359.9 ? startAngle + 359.9 : endAngle;
  const start = polarToCartesian(cx, cy, r, safeEnd);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = safeEnd - startAngle <= 180 ? "0" : "1";
  return `M ${end.x.toFixed(2)} ${end.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${start.x.toFixed(2)} ${start.y.toFixed(2)}`;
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
  startAngle = -90,
  endAngle = 90,
  showTicks = false,
  tickStep,
  formatValue,
  centerContent,
  showTooltip = false,
  animated = true,
  className = "",
  style,
  ...rest
}: ArcGaugeProps) {
  const [hovered, setHovered] = useState(false);

  const clamped = Math.min(Math.max(value, min), max);
  const span = max > min ? max - min : 1;
  const ratio = max > min ? (clamped - min) / span : 0;
  const sweep = Math.max(10, endAngle - startAngle);
  const effectiveEnd = startAngle + sweep;
  const isSemi = startAngle >= -95 && endAngle <= 95;

  const r = (size - strokeWidth - (showTicks ? 44 : 0)) / 2;
  const cx = size / 2;
  const svgH = isSemi ? size * 0.64 : size;
  const cy = isSemi ? size / 2 + 8 : size / 2;

  const arcLen = (Math.PI * 2 * r * sweep) / 360;
  const dashOffset = arcLen * (1 - ratio);
  const trackD = describeArc(cx, cy, r, startAngle, effectiveEnd);

  const matchedRange = ranges?.find((rg) => clamped >= rg.from && clamped <= rg.to);
  const activeColor = color ?? matchedRange?.color ?? "var(--dx-brand)";

  const formatted = formatValue
    ? formatValue(clamped)
    : `${Math.round(clamped * 10) / 10}${unit}`;

  const ticks: number[] = [];
  if (showTicks) {
    const step = tickStep && tickStep > 0 ? tickStep : span / 4;
    for (let v = min; v <= max + step * 0.001 && ticks.length <= 20; v += step) {
      ticks.push(Number(v.toFixed(4)));
    }
  }

  return (
    <div
      className={`dx-arc-gauge ${className}`.trim()}
      style={{ width: size, position: "relative", ...style }}
      onMouseEnter={() => showTooltip && setHovered(true)}
      onMouseLeave={() => showTooltip && setHovered(false)}
      {...rest}
    >
      <svg
        width={size}
        height={svgH}
        viewBox={`0 0 ${size} ${svgH}`}
        role="img"
        aria-label={`Arc gauge ${formatted}`}
      >
        <path
          d={trackD}
          fill="none"
          stroke="var(--dx-border-hairline)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {ranges?.map((rg, idx) => {
          const startRatio = Math.max(0, Math.min(1, (rg.from - min) / span));
          const endRatio = Math.max(0, Math.min(1, (rg.to - min) / span));
          if (endRatio <= startRatio) return null;
          const a0 = startAngle + startRatio * sweep;
          const a1 = startAngle + endRatio * sweep;
          return (
            <path
              key={idx}
              d={describeArc(cx, cy, r, a0, a1)}
              fill="none"
              stroke={rg.color}
              strokeOpacity={0.32}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
            />
          );
        })}
        <path
          d={trackD}
          fill="none"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={dashOffset}
          className={animated ? "dx-arc-gauge__progress" : undefined}
        />
        {ticks.map((tv) => {
          const tRatio = (tv - min) / span;
          const angle = startAngle + tRatio * sweep;
          const inner = polarToCartesian(cx, cy, r - strokeWidth / 2 - 2, angle);
          const outer = polarToCartesian(cx, cy, r - strokeWidth / 2 - 7, angle);
          const labelPt = polarToCartesian(cx, cy, r + strokeWidth / 2 + 10, angle);
          return (
            <g key={tv}>
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="var(--dx-ink-muted)"
                strokeWidth={1}
              />
              <text
                x={labelPt.x}
                y={labelPt.y + 3}
                textAnchor="middle"
                fill="var(--dx-ink-muted)"
                fontSize={9}
                fontFamily="var(--dx-mono)"
              >
                {formatValue ? formatValue(tv) : tv}
              </text>
            </g>
          );
        })}
        {centerContent === undefined ? (
          <text
            x={cx}
            y={isSemi ? cy - 10 : cy + 6}
            textAnchor="middle"
            fill="var(--dx-ink-primary)"
            fontSize={22}
            fontWeight={600}
            fontFamily="var(--dx-font)"
          >
            {formatted}
          </text>
        ) : null}
      </svg>
      {centerContent !== undefined ? (
        <div
          className="dx-arc-gauge__center"
          style={{
            position: "absolute",
            insetInlineStart: 0,
            insetInlineEnd: 0,
            top: isSemi ? svgH * 0.48 : svgH * 0.36,
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          {centerContent}
        </div>
      ) : null}
      {showTooltip && hovered ? (
        <div className="dx-chart__tooltip" role="tooltip">
          <div className="dx-chart__tooltip-title">{label ?? "Value"}</div>
          <div className="dx-chart__tooltip-row">
            <span className="dx-chart__tooltip-dot" style={{ background: activeColor }} />
            <strong className="dx-chart__tooltip-val">
              {formatted} ({Math.round(ratio * 100)}%)
            </strong>
          </div>
        </div>
      ) : null}
      {label ? <div className="dx-arc-gauge__label">{label}</div> : null}
    </div>
  );
}
