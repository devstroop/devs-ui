import type { SVGProps } from "react";

export type SparklineType = "line" | "area" | "bar";

export interface SparklineProps extends Omit<SVGProps<SVGSVGElement>, "type"> {
  data: number[];
  type?: SparklineType;
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
}

export function Sparkline({
  data,
  type = "line",
  width = 140,
  height = 36,
  color = "var(--ui-brand)",
  strokeWidth = 2,
  className = "",
  ...rest
}: SparklineProps) {
  if (data.length === 0) {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={`ui-sparkline ${className}`.trim()}
        role="img"
        aria-label="Sparkline (0 points)"
        {...rest}
      />
    );
  }

  const pad = 3;
  const innerW = Math.max(1, width - pad * 2);
  const innerH = Math.max(1, height - pad * 2);
  const min = Math.min(...data);
  const max = Math.max(...data);
  const isFlat = max === min;
  const span = max - min || 1;

  const points = data.map((v, i) => {
    const x = pad + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = isFlat ? pad + innerH / 2 : pad + innerH - ((v - min) / span) * innerH;
    return { x, y, v };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${(height - pad).toFixed(1)} L${points[0].x.toFixed(1)},${(height - pad).toFixed(1)} Z`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`ui-sparkline ${className}`.trim()}
      role="img"
      aria-label={`Sparkline (${data.length} points)`}
      {...rest}
    >
      {type === "bar" ? (
        points.map((p, i) => {
          const barW = Math.max(2, innerW / data.length - 2);
          const x = pad + (i * innerW) / data.length + 1;
          const barH = Math.max(2, height - pad - p.y);
          return (
            <rect
              key={i}
              x={x}
              y={height - pad - barH}
              width={barW}
              height={barH}
              rx={1.5}
              fill={color}
            />
          );
        })
      ) : (
        <>
          {type === "area" ? (
            <path d={areaPath} fill={color} fillOpacity={0.16} stroke="none" />
          ) : null}
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}
