import { useMemo, useState, type HTMLAttributes } from "react";

export interface HeatmapCellClickEvent {
  rowIndex: number;
  colIndex: number;
  yLabel: string;
  xLabel: string;
  value: number;
}

export interface HeatmapProps extends HTMLAttributes<HTMLDivElement> {
  xLabels: string[];
  yLabels: string[];
  data: number[][];
  min?: number;
  max?: number;
  width?: number;
  height?: number;
  color?: string;
  showValues?: boolean;
  formatValue?: (value: number) => string;
  onCellClick?: (event: HeatmapCellClickEvent) => void;
}

export function Heatmap({
  xLabels,
  yLabels,
  data,
  min,
  max,
  width = 560,
  height = 240,
  color = "var(--ui-brand)",
  showValues = false,
  formatValue,
  onCellClick,
  className = "",
  style,
  ...rest
}: HeatmapProps) {
  const [hovered, setHovered] = useState<{ r: number; c: number; val: number } | null>(null);

  const { lo, span } = useMemo(() => {
    const vals: number[] = [];
    for (const row of data) {
      for (const v of row) {
        if (Number.isFinite(v)) vals.push(v);
      }
    }
    const rawMin = min ?? (vals.length > 0 ? Math.min(...vals) : 0);
    const rawMax = max ?? (vals.length > 0 ? Math.max(...vals) : 1);
    return { lo: rawMin, span: rawMax > rawMin ? rawMax - rawMin : 1 };
  }, [data, min, max]);

  const padLeft = 64;
  const padTop = 12;
  const padRight = 12;
  const padBottom = 28;
  const rows = Math.max(1, yLabels.length);
  const cols = Math.max(1, xLabels.length);
  const cellW = Math.max(4, (width - padLeft - padRight) / cols);
  const cellH = Math.max(4, (height - padTop - padBottom) / rows);

  return (
    <div
      className={`ui-heatmap ${className}`.trim()}
      style={{ position: "relative", ...style }}
      {...rest}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ui-heatmap__svg"
        style={{ height }}
        role="img"
        aria-label={`Heatmap (${yLabels.length} by ${xLabels.length})`}
        onMouseLeave={() => setHovered(null)}
      >
        {yLabels.map((yl, r) => (
          <g key={`${yl}-${r}`}>
            <text
              x={padLeft - 8}
              y={padTop + r * cellH + cellH / 2 + 4}
              textAnchor="end"
              fill="var(--ui-ink-muted)"
              fontSize={10}
              fontFamily="var(--ui-font)"
            >
              {yl}
            </text>
            {xLabels.map((xl, c) => {
              const val = data[r]?.[c] ?? 0;
              const ratio = Math.max(0, Math.min(1, (val - lo) / span));
              const isHov = hovered !== null && hovered.r === r && hovered.c === c;
              const x = padLeft + c * cellW;
              const y = padTop + r * cellH;
              return (
                <g key={`${xl}-${c}`}>
                  <rect
                    x={x + 1}
                    y={y + 1}
                    width={Math.max(1, cellW - 2)}
                    height={Math.max(1, cellH - 2)}
                    rx={2}
                    fill={color}
                    fillOpacity={0.1 + ratio * 0.85}
                    stroke={isHov ? "var(--ui-ink-primary)" : "transparent"}
                    strokeWidth={isHov ? 1.5 : 0}
                    className="ui-heatmap__cell"
                    role={onCellClick ? "button" : undefined}
                    tabIndex={onCellClick ? 0 : undefined}
                    aria-label={`${yl}, ${xl}: ${formatValue ? formatValue(val) : val}`}
                    onMouseEnter={() => setHovered({ r, c, val })}
                    onClick={() =>
                      onCellClick?.({
                        rowIndex: r,
                        colIndex: c,
                        yLabel: yl,
                        xLabel: xl,
                        value: val,
                      })
                    }
                    onKeyDown={(e) => {
                      if (onCellClick && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        onCellClick({
                          rowIndex: r,
                          colIndex: c,
                          yLabel: yl,
                          xLabel: xl,
                          value: val,
                        });
                      }
                    }}
                  />
                  {showValues && cellW >= 24 && cellH >= 16 ? (
                    <text
                      x={x + cellW / 2}
                      y={y + cellH / 2 + 3.5}
                      textAnchor="middle"
                      fill={ratio > 0.62 ? "var(--ui-surface-page)" : "var(--ui-ink-primary)"}
                      fontSize={9}
                      fontFamily="var(--ui-mono)"
                      pointerEvents="none"
                    >
                      {formatValue ? formatValue(val) : Math.round(val * 10) / 10}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        ))}

        {xLabels.map((xl, c) => (
          <text
            key={`${xl}-${c}`}
            x={padLeft + c * cellW + cellW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="var(--ui-ink-muted)"
            fontSize={10}
            fontFamily="var(--ui-font)"
          >
            {xl}
          </text>
        ))}
      </svg>

      {hovered ? (
        <div className="ui-chart__tooltip" role="tooltip">
          <div className="ui-chart__tooltip-title">
            {yLabels[hovered.r]} · {xLabels[hovered.c]}
          </div>
          <div className="ui-chart__tooltip-row">
            <span className="ui-chart__tooltip-dot" style={{ background: color }} />
            <strong className="ui-chart__tooltip-val">
              {formatValue ? formatValue(hovered.val) : hovered.val}
            </strong>
          </div>
        </div>
      ) : null}
    </div>
  );
}
