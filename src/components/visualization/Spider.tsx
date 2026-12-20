import { useMemo, type HTMLAttributes } from "react";

export interface SpiderSeries {
  name: string;
  color?: string;
  values: number[];
}

export interface SpiderProps extends HTMLAttributes<HTMLDivElement> {
  axes: string[];
  series: SpiderSeries[];
  maxValue?: number;
  levels?: number;
  size?: number;
  showLegend?: boolean;
}

const PALETTE = [
  "var(--ui-series-1)",
  "var(--ui-series-2)",
  "var(--ui-series-3)",
  "var(--ui-series-4)",
  "var(--ui-series-5)",
  "var(--ui-series-6)",
];

export function Spider({
  axes,
  series,
  maxValue,
  levels = 4,
  size = 280,
  showLegend = true,
  className = "",
  style,
  ...rest
}: SpiderProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = Math.max(40, size / 2 - 44);
  const displayAxes =
    axes.length >= 3
      ? axes
      : [...axes, ...Array.from({ length: 3 - axes.length }, () => "")];
  const count = displayAxes.length;

  const resolvedMax = useMemo(() => {
    if (maxValue !== undefined && maxValue > 0) return maxValue;
    let hi = 1;
    for (const s of series) {
      for (const v of s.values.slice(0, count)) {
        if (Number.isFinite(v) && v > hi) hi = v;
      }
    }
    return hi;
  }, [maxValue, series]);

  const pointAt = (axisIdx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (axisIdx / count) * Math.PI * 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  return (
    <div className={`ui-spider ${className}`.trim()} style={style} {...rest}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="ui-spider__svg"
        role="img"
        aria-label="Spider radar chart"
      >
        {Array.from({ length: levels }, (_, lvlIdx) => {
          const ratio = (lvlIdx + 1) / levels;
          const pts = displayAxes
            .map((_, i) => {
              const p = pointAt(i, ratio);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          return (
            <polygon
              key={lvlIdx}
              points={pts}
              fill="none"
              stroke="var(--ui-border-hairline)"
              strokeDasharray={lvlIdx + 1 === levels ? undefined : "2 2"}
            />
          );
        })}

        {displayAxes.map((axis, i) => {
          const edge = pointAt(i, 1);
          const labelPt = pointAt(i, 1.18);
          return (
            <g key={`${axis}-${i}`}>
              <line
                x1={cx}
                y1={cy}
                x2={edge.x}
                y2={edge.y}
                stroke="var(--ui-border-hairline)"
              />
              {axis ? (
                <text
                  x={labelPt.x}
                  y={labelPt.y + 4}
                  textAnchor="middle"
                  fill="var(--ui-ink-muted)"
                  fontSize={10}
                  fontFamily="var(--ui-font)"
                >
                  {axis}
                </text>
              ) : null}
            </g>
          );
        })}

        {series.map((s, sIdx) => {
          const color = s.color ?? PALETTE[sIdx % PALETTE.length];
          const pts = displayAxes.map((_, i) => {
            const rawVal = s.values[i] ?? 0;
            const val = Number.isFinite(rawVal) ? Math.max(0, rawVal) : 0;
            return pointAt(i, Math.min(1, val / resolvedMax));
          });
          const polyPts = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
          return (
            <g key={s.name}>
              <polygon
                points={polyPts}
                fill={color}
                fillOpacity={0.18}
                stroke={color}
                strokeWidth={2}
              />
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
              ))}
            </g>
          );
        })}
      </svg>

      {showLegend && series.length > 0 ? (
        <div className="ui-chart__legend">
          {series.map((s, idx) => (
            <span key={s.name} className="ui-chart__legend-item">
              <span
                className="ui-chart__legend-dot"
                style={{ background: s.color ?? PALETTE[idx % PALETTE.length] }}
              />
              {s.name}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
