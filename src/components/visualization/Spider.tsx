import { useMemo, useState, type HTMLAttributes } from "react";

export interface SpiderSeries {
  name: string;
  color?: string;
  values: number[];
}

export type SpiderGridShape = "polygon" | "circle";
export type SpiderMode = "radar" | "polar";
export type SpiderLegendPosition = "top" | "bottom" | "left" | "right";

export interface SpiderProps extends HTMLAttributes<HTMLDivElement> {
  axes: string[];
  series: SpiderSeries[];
  maxValue?: number;
  levels?: number;
  size?: number;
  showLegend?: boolean;
  legendPosition?: SpiderLegendPosition;
  gridShape?: SpiderGridShape;
  mode?: SpiderMode;
  showMarkers?: boolean;
  markerSize?: number;
  formatValue?: (value: number) => string;
}

const PALETTE = [
  "var(--dx-series-1)",
  "var(--dx-series-2)",
  "var(--dx-series-3)",
  "var(--dx-series-4)",
  "var(--dx-series-5)",
  "var(--dx-series-6)",
];

export function Spider({
  axes,
  series,
  maxValue,
  levels = 4,
  size = 280,
  showLegend = true,
  legendPosition = "bottom",
  gridShape = "polygon",
  mode = "radar",
  showMarkers = true,
  markerSize = 3,
  formatValue,
  className = "",
  style,
  ...rest
}: SpiderProps) {
  const [hiddenSeries, setHiddenSeries] = useState<Record<number, boolean>>({});
  const [hoverAxis, setHoverAxis] = useState<number | null>(null);

  const cx = size / 2;
  const cy = size / 2;
  const radius = Math.max(40, size / 2 - 44);
  const displayAxes =
    axes.length >= 3
      ? axes
      : [...axes, ...Array.from({ length: 3 - axes.length }, () => "")];
  const count = displayAxes.length;

  const visibleEntries = useMemo(
    () =>
      series
        .map((s, originalIndex) => ({
          series: s,
          originalIndex,
          color: s.color ?? PALETTE[originalIndex % PALETTE.length],
        }))
        .filter(({ originalIndex }) => !hiddenSeries[originalIndex]),
    [series, hiddenSeries],
  );

  const resolvedMax = useMemo(() => {
    if (maxValue !== undefined && maxValue > 0) return maxValue;
    let hi = 1;
    for (const { series: s } of visibleEntries) {
      for (const v of s.values.slice(0, count)) {
        if (Number.isFinite(v) && v > hi) hi = v;
      }
    }
    return hi;
  }, [maxValue, visibleEntries, count]);

  const pointAt = (axisIdx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (axisIdx / count) * Math.PI * 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
      angle,
    };
  };

  const toggleSeries = (idx: number) => {
    setHiddenSeries((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const legendNode =
    showLegend && series.length > 0 ? (
      <div className="dx-chart__legend">
        {series.map((s, idx) => {
          const isHidden = Boolean(hiddenSeries[idx]);
          return (
            <button
              key={s.name}
              type="button"
              aria-pressed={!isHidden}
              onClick={() => toggleSeries(idx)}
              className={`dx-chart__legend-item ${isHidden ? "dx-chart__legend-item--hidden" : ""}`.trim()}
            >
              <span
                className="dx-chart__legend-dot"
                style={{ background: s.color ?? PALETTE[idx % PALETTE.length] }}
              />
              {s.name}
            </button>
          );
        })}
      </div>
    ) : null;

  return (
    <div
      className={`dx-spider dx-chart--legend-${legendPosition} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {legendPosition === "top" || legendPosition === "left" ? legendNode : null}

      <div className="dx-spider__canvas" style={{ position: "relative" }}>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          width={size}
          height={size}
          className="dx-spider__svg"
          role="img"
          aria-label={mode === "polar" ? "Polar column chart" : "Spider radar chart"}
          onMouseLeave={() => setHoverAxis(null)}
        >
          {Array.from({ length: levels }, (_, lvlIdx) => {
            const ratio = (lvlIdx + 1) / levels;
            if (gridShape === "circle") {
              return (
                <circle
                  key={lvlIdx}
                  cx={cx}
                  cy={cy}
                  r={radius * ratio}
                  fill="none"
                  stroke="var(--dx-border-hairline)"
                  strokeDasharray={lvlIdx + 1 === levels ? undefined : "2 2"}
                />
              );
            }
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
                stroke="var(--dx-border-hairline)"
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
                  stroke={hoverAxis === i ? "var(--dx-border-strong)" : "var(--dx-border-hairline)"}
                />
                {axis ? (
                  <text
                    x={labelPt.x}
                    y={labelPt.y + 4}
                    textAnchor="middle"
                    fill={hoverAxis === i ? "var(--dx-ink-primary)" : "var(--dx-ink-muted)"}
                    fontSize={10}
                    fontWeight={hoverAxis === i ? 600 : 400}
                    fontFamily="var(--dx-font)"
                  >
                    {axis}
                  </text>
                ) : null}
              </g>
            );
          })}

          {mode === "polar"
            ? visibleEntries.map(({ series: s, color }, vIdx) => {
                const sectorSweep = (Math.PI * 2) / count;
                const subSweep = (sectorSweep * 0.72) / Math.max(1, visibleEntries.length);
                return displayAxes.map((_, i) => {
                  const rawVal = s.values[i] ?? 0;
                  const val = Number.isFinite(rawVal) ? Math.max(0, rawVal) : 0;
                  const r = radius * Math.min(1, val / resolvedMax);
                  if (r <= 0.5) return null;
                  const startA = -Math.PI / 2 + i * sectorSweep - (sectorSweep * 0.36) + vIdx * subSweep;
                  const endA = startA + subSweep;
                  const x1 = cx + Math.cos(startA) * r;
                  const y1 = cy + Math.sin(startA) * r;
                  const x2 = cx + Math.cos(endA) * r;
                  const y2 = cy + Math.sin(endA) * r;
                  const d = `M${cx.toFixed(1)},${cy.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
                  return (
                    <path
                      key={`${s.name}-${i}`}
                      d={d}
                      fill={color}
                      fillOpacity={hoverAxis === null || hoverAxis === i ? 0.65 : 0.28}
                      stroke={color}
                      strokeWidth={1}
                      onMouseEnter={() => setHoverAxis(i)}
                    />
                  );
                });
              })
            : visibleEntries.map(({ series: s, color }) => {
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
                    {showMarkers
                      ? pts.map((p, i) => (
                          <circle
                            key={i}
                            cx={p.x}
                            cy={p.y}
                            r={hoverAxis === i ? markerSize + 1.5 : markerSize}
                            fill={color}
                            className="dx-chart__point"
                            onMouseEnter={() => setHoverAxis(i)}
                          />
                        ))
                      : null}
                  </g>
                );
              })}
        </svg>

        {hoverAxis !== null && displayAxes[hoverAxis] ? (
          <div className="dx-chart__tooltip">
            <div className="dx-chart__tooltip-title">{displayAxes[hoverAxis]}</div>
            {visibleEntries.map(({ series: s, color }) => {
              const v = s.values[hoverAxis] ?? 0;
              return (
                <div key={s.name} className="dx-chart__tooltip-row">
                  <span className="dx-chart__tooltip-dot" style={{ background: color }} />
                  <span>{s.name}:</span>
                  <strong className="dx-chart__tooltip-val">
                    {formatValue ? formatValue(v) : v}
                  </strong>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {legendPosition === "bottom" || legendPosition === "right" ? legendNode : null}
    </div>
  );
}
