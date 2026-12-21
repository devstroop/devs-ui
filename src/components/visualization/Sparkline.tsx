import { useState, type SVGProps } from "react";

export type SparklineType = "line" | "area" | "bar";
export type SparklineCurve = "linear" | "smooth" | "step";

export interface SparklineProps extends Omit<SVGProps<SVGSVGElement>, "type"> {
  data: number[];
  type?: SparklineType;
  curve?: SparklineCurve;
  width?: number;
  height?: number;
  color?: string;
  negativeColor?: string;
  strokeWidth?: number;
  highlightMinMax?: boolean;
  showLastMarker?: boolean;
  referenceLine?: number;
  bandRange?: [number, number];
  showTooltip?: boolean;
}

interface Pt {
  x: number;
  y: number;
  v: number;
}

function buildPath(pts: Pt[], curve: SparklineCurve): string {
  if (pts.length === 0) return "";
  if (pts.length === 1 || curve === "linear") {
    return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  }
  if (curve === "step") {
    const segs = [`M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`];
    for (let i = 1; i < pts.length; i += 1) {
      segs.push(`H${pts[i].x.toFixed(1)} V${pts[i].y.toFixed(1)}`);
    }
    return segs.join(" ");
  }
  const segs = [`M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    segs.push(
      `C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`,
    );
  }
  return segs.join(" ");
}

export function Sparkline({
  data,
  type = "line",
  curve = "linear",
  width = 140,
  height = 36,
  color = "var(--ui-brand)",
  negativeColor = "var(--ui-err-dot)",
  strokeWidth = 2,
  highlightMinMax = false,
  showLastMarker = false,
  referenceLine,
  bandRange,
  showTooltip = false,
  className = "",
  ...rest
}: SparklineProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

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

  const pad = 4;
  const innerW = Math.max(1, width - pad * 2);
  const innerH = Math.max(1, height - pad * 2);
  const hasNeg = data.some((v) => v < 0);

  const extraVals: number[] = [];
  if (hasNeg) extraVals.push(0);
  if (referenceLine !== undefined) extraVals.push(referenceLine);
  if (bandRange) extraVals.push(bandRange[0], bandRange[1]);

  const min = Math.min(...data, ...extraVals);
  const max = Math.max(...data, ...extraVals);
  const isFlat = max === min;
  const span = max - min || 1;

  const yFor = (v: number) =>
    isFlat ? pad + innerH / 2 : pad + innerH - ((v - min) / span) * innerH;

  const points: Pt[] = data.map((v, i) => ({
    x: pad + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW),
    y: yFor(v),
    v,
  }));

  const zeroY = hasNeg ? yFor(0) : height - pad;
  const linePath = buildPath(points, curve);
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${zeroY.toFixed(1)} L${points[0].x.toFixed(1)},${zeroY.toFixed(1)} Z`;

  let minIdx = 0;
  let maxIdx = 0;
  if (highlightMinMax) {
    data.forEach((v, i) => {
      if (v < data[minIdx]) minIdx = i;
      if (v > data[maxIdx]) maxIdx = i;
    });
  }

  const hovered = showTooltip && hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`ui-sparkline ${className}`.trim()}
      role="img"
      aria-label={`Sparkline (${data.length} points)`}
      onMouseLeave={() => showTooltip && setHoverIdx(null)}
      onMouseMove={
        showTooltip
          ? (e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              if (rect.width <= 0) return;
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              setHoverIdx(Math.round(ratio * (data.length - 1)));
            }
          : undefined
      }
      {...rest}
    >
      {bandRange ? (
        <rect
          x={pad}
          y={yFor(Math.max(bandRange[0], bandRange[1]))}
          width={innerW}
          height={Math.max(1, Math.abs(yFor(bandRange[0]) - yFor(bandRange[1])))}
          fill="var(--ui-brand-soft)"
          opacity={0.45}
        />
      ) : null}

      {hasNeg ? (
        <line
          x1={pad}
          y1={zeroY}
          x2={width - pad}
          y2={zeroY}
          stroke="var(--ui-border-strong)"
          strokeWidth={1}
        />
      ) : null}

      {referenceLine !== undefined ? (
        <line
          x1={pad}
          y1={yFor(referenceLine)}
          x2={width - pad}
          y2={yFor(referenceLine)}
          stroke="var(--ui-warn-dot)"
          strokeWidth={1}
          strokeDasharray="3 2"
        />
      ) : null}

      {type === "bar" ? (
        points.map((p, i) => {
          const barW = Math.max(2, innerW / data.length - 2);
          const x = pad + (i * innerW) / data.length + 1;
          const barTop = Math.min(p.y, zeroY);
          const barH = Math.max(2, Math.abs(zeroY - p.y));
          return (
            <rect
              key={i}
              x={x}
              y={barTop}
              width={barW}
              height={barH}
              rx={1.5}
              fill={p.v < 0 ? negativeColor : color}
              opacity={hovered && hoverIdx !== i ? 0.55 : 1}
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

      {highlightMinMax && data.length > 1 ? (
        <>
          <circle cx={points[minIdx].x} cy={points[minIdx].y} r={2.5} fill={negativeColor} />
          <circle cx={points[maxIdx].x} cy={points[maxIdx].y} r={2.5} fill="var(--ui-ok-dot)" />
        </>
      ) : null}

      {showLastMarker ? (
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r={2.8}
          fill={color}
        />
      ) : null}

      {hovered ? (
        <g>
          <line
            x1={hovered.x}
            y1={pad}
            x2={hovered.x}
            y2={height - pad}
            stroke="var(--ui-border-strong)"
            strokeWidth={1}
            strokeDasharray="2 2"
          />
          <circle cx={hovered.x} cy={hovered.y} r={3} fill={color} />
          <title>{String(hovered.v)}</title>
        </g>
      ) : null}
    </svg>
  );
}
