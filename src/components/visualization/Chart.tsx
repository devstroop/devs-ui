import { useCallback, useEffect, useMemo, useRef, useState, type HTMLAttributes, type PointerEvent } from "react";

export type ChartType =
  | "line"
  | "area"
  | "bar"
  | "stackedBar"
  | "stackedArea"
  | "scatter"
  | "pie"
  | "donut";

export type ChartCurve = "linear" | "smooth" | "step";

export interface ChartSeries {
  name: string;
  color?: string;
  data: number[];
}

export interface ChartClickEvent {
  seriesIndex: number;
  seriesName: string;
  categoryIndex: number;
  category: string;
  value: number;
}

export interface ChartProps extends HTMLAttributes<HTMLDivElement> {
  categories: string[];
  series: ChartSeries[];
  type?: ChartType;
  curve?: ChartCurve;
  width?: number;
  height?: number;
  innerRadiusRatio?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  showDataTable?: boolean;
  animated?: boolean;
  allowZoom?: boolean;
  syncGroup?: string;
  onSeriesClick?: (event: ChartClickEvent) => void;
  onLegendClick?: (seriesIndex: number, series: ChartSeries, visible: boolean) => void;
}

const PALETTE = [
  "var(--ui-series-1)",
  "var(--ui-series-2)",
  "var(--ui-series-3)",
  "var(--ui-series-4)",
  "var(--ui-series-5)",
  "var(--ui-series-6)",
  "var(--ui-series-7)",
  "var(--ui-series-8)",
  "var(--ui-series-9)",
  "var(--ui-series-10)",
  "var(--ui-series-11)",
  "var(--ui-series-12)",
];

type SyncListener = (index: number | null) => void;
const syncChannels = new Map<string, Set<SyncListener>>();

function subscribeSync(group: string, listener: SyncListener): () => void {
  let set = syncChannels.get(group);
  if (!set) {
    set = new Set();
    syncChannels.set(group, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
    if (set && set.size === 0) syncChannels.delete(group);
  };
}

function broadcastSync(group: string, index: number | null): void {
  const set = syncChannels.get(group);
  if (!set) return;
  for (const listener of set) {
    listener(index);
  }
}

function formatTick(val: number, span: number): string {
  if (span < 2) return String(Number(val.toFixed(2)));
  if (span < 10) return String(Number(val.toFixed(1)));
  return String(Math.round(val));
}

interface Point {
  x: number;
  y: number;
}

function buildLinePath(pts: Point[], curve: ChartCurve): string {
  if (pts.length === 0) return "";
  if (pts.length === 1 || curve === "linear") {
    return pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
  }
  if (curve === "step") {
    const segs = [`M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`];
    for (let i = 1; i < pts.length; i += 1) {
      segs.push(`H${pts[i].x.toFixed(1)} V${pts[i].y.toFixed(1)}`);
    }
    return segs.join(" ");
  }
  // Catmull-Rom to cubic Bezier ("smooth")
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

function buildSlicePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = endAngle - startAngle;
  const largeArc = sweep > Math.PI ? 1 : 0;
  const x1 = cx + outerR * Math.cos(startAngle);
  const y1 = cy + outerR * Math.sin(startAngle);
  const x2 = cx + outerR * Math.cos(endAngle);
  const y2 = cy + outerR * Math.sin(endAngle);

  if (innerR <= 0) {
    return `M${cx.toFixed(1)},${cy.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} A${outerR.toFixed(1)},${outerR.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
  }
  const ix1 = cx + innerR * Math.cos(endAngle);
  const iy1 = cy + innerR * Math.sin(endAngle);
  const ix2 = cx + innerR * Math.cos(startAngle);
  const iy2 = cy + innerR * Math.sin(startAngle);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} A${outerR.toFixed(1)},${outerR.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)},${y2.toFixed(1)} L${ix1.toFixed(1)},${iy1.toFixed(1)} A${innerR.toFixed(1)},${innerR.toFixed(1)} 0 ${largeArc} 0 ${ix2.toFixed(1)},${iy2.toFixed(1)} Z`;
}

export function Chart({
  categories,
  series,
  type = "line",
  curve = "linear",
  width = 640,
  height = 240,
  innerRadiusRatio = 0.58,
  showLegend = true,
  showGrid = true,
  showDataTable = false,
  animated = true,
  allowZoom = false,
  syncGroup,
  onSeriesClick,
  onLegendClick,
  className = "",
  style,
  ...rest
}: ChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Record<number, boolean>>({});
  const [zoomRange, setZoomRange] = useState<[number, number] | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const panStartXRef = useRef<number | null>(null);
  const panStartRangeRef = useRef<[number, number] | null>(null);

  const isRadial = type === "pie" || type === "donut";
  const isStacked = type === "stackedBar" || type === "stackedArea";
  const isBarLike = type === "bar" || type === "stackedBar";

  useEffect(() => {
    if (!syncGroup) return;
    return subscribeSync(syncGroup, (idx) => {
      setHoverIdx(idx);
    });
  }, [syncGroup]);

  const updateHover = (idx: number | null) => {
    setHoverIdx(idx);
    if (syncGroup) broadcastSync(syncGroup, idx);
  };

  useEffect(() => {
    setZoomRange((prev) => {
      if (!prev || categories.length <= 2) return null;
      const maxIdx = categories.length - 1;
      const nextStart = Math.max(0, Math.min(prev[0], maxIdx - 1));
      const nextEnd = Math.max(nextStart + 1, Math.min(prev[1], maxIdx));
      if (nextStart === 0 && nextEnd === maxIdx) return null;
      return nextStart === prev[0] && nextEnd === prev[1] ? prev : [nextStart, nextEnd];
    });
  }, [categories.length]);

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

  const toggleSeries = (idx: number) => {
    const nextHidden = !hiddenSeries[idx];
    setHiddenSeries((prev) => ({ ...prev, [idx]: nextHidden }));
    onLegendClick?.(idx, series[idx], !nextHidden);
  };

  const totalCats = categories.length;
  const viewStart = zoomRange ? Math.max(0, Math.min(zoomRange[0], Math.max(0, totalCats - 1))) : 0;
  const viewEnd = zoomRange
    ? Math.max(viewStart, Math.min(zoomRange[1], Math.max(0, totalCats - 1)))
    : Math.max(0, totalCats - 1);
  const visibleCats = useMemo(
    () => (totalCats > 0 ? categories.slice(viewStart, viewEnd + 1) : []),
    [categories, viewStart, viewEnd, totalCats],
  );

  const zoomIn = useCallback(() => {
    if (totalCats <= 2) return;
    setZoomRange((prev) => {
      const start = prev ? Math.max(0, Math.min(prev[0], totalCats - 1)) : 0;
      const end = prev ? Math.max(start, Math.min(prev[1], totalCats - 1)) : totalCats - 1;
      const len = end - start + 1;
      if (len <= 2) return prev;
      const trim = Math.max(1, Math.floor(len * 0.2));
      const nextStart = Math.min(start + Math.floor(trim / 2), end - 1);
      const nextEnd = Math.max(nextStart + 1, end - Math.ceil(trim / 2));
      return [nextStart, nextEnd];
    });
  }, [totalCats]);

  const zoomOut = useCallback(() => {
    setZoomRange((prev) => {
      if (!prev) return null;
      const start = Math.max(0, Math.min(prev[0], totalCats - 1));
      const end = Math.max(start, Math.min(prev[1], totalCats - 1));
      const len = end - start + 1;
      const grow = Math.max(1, Math.ceil(len * 0.25));
      const nextStart = Math.max(0, start - Math.floor(grow / 2));
      const nextEnd = Math.min(totalCats - 1, end + Math.ceil(grow / 2));
      return nextStart === 0 && nextEnd === totalCats - 1 ? null : [nextStart, nextEnd];
    });
  }, [totalCats]);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || !allowZoom || isRadial || totalCats <= 2) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      if (e.deltaY < 0) zoomIn();
      else zoomOut();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [allowZoom, isRadial, totalCats, zoomIn, zoomOut]);

  const handlePanStart = (e: PointerEvent<SVGSVGElement>) => {
    if (!allowZoom || !zoomRange || isRadial) return;
    try {
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    panStartXRef.current = e.clientX;
    panStartRangeRef.current = zoomRange;
  };

  const handlePanMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!allowZoom || panStartXRef.current === null || !panStartRangeRef.current) return;
    const dx = e.clientX - panStartXRef.current;
    const [s0, e0] = panStartRangeRef.current;
    const windowSize = e0 - s0;
    const stepPx = Math.max(20, (width - 60) / Math.max(1, windowSize + 1));
    const shift = -Math.round(dx / stepPx);
    if (shift === 0) return;
    const nextStart = Math.max(0, Math.min(totalCats - 1 - windowSize, s0 + shift));
    setZoomRange([nextStart, nextStart + windowSize]);
  };

  const handlePanEnd = (e?: PointerEvent<SVGSVGElement>) => {
    if (e) {
      try {
        (e.currentTarget as SVGSVGElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    panStartXRef.current = null;
    panStartRangeRef.current = null;
  };

  // --- Pie / Donut rendering ---
  const pieSlices = useMemo(() => {
    if (!isRadial) return [];
    const singleSeriesMode = series.length === 1;
    if (singleSeriesMode && hiddenSeries[0]) return [];
    const rawItems = singleSeriesMode
      ? categories.map((cat, idx) => ({
          label: cat,
          value: Math.max(0, series[0]?.data[idx] ?? 0),
          color: PALETTE[idx % PALETTE.length],
          seriesIndex: 0,
          seriesName: series[0]?.name ?? cat,
          categoryIndex: idx,
        }))
      : visibleEntries.map(({ series: s, originalIndex, color }) => ({
          label: s.name,
          value: Math.max(0, s.data.reduce((sum, v) => sum + (Number.isFinite(v) ? v : 0), 0)),
          color,
          seriesIndex: originalIndex,
          seriesName: s.name,
          categoryIndex: 0,
        }));

    const total = rawItems.reduce((sum, item) => sum + item.value, 0);
    let cursor = -Math.PI / 2;
    return rawItems.map((item, idx) => {
      const fraction = total > 0 ? item.value / total : 0;
      const startAngle = cursor;
      const endAngle = cursor + fraction * Math.PI * 2;
      cursor = endAngle;
      const syncIdx = singleSeriesMode ? item.categoryIndex : item.seriesIndex;
      return { ...item, idx, syncIdx, fraction, startAngle, endAngle, total };
    });
  }, [isRadial, series, categories, visibleEntries]);

  const hoveredSlice = useMemo(
    () => (isRadial && hoverIdx !== null ? pieSlices.find((s) => s.syncIdx === hoverIdx) ?? null : null),
    [isRadial, hoverIdx, pieSlices],
  );

  // --- Cartesian calculations ---
  const padLeft = 44;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minVal, span } = useMemo(() => {
    if (isRadial || visibleEntries.length === 0 || visibleCats.length === 0) {
      return { minVal: 0, maxVal: 1, span: 1 };
    }
    if (isStacked) {
      let maxSum = 0;
      let minSum = 0;
      for (let localIdx = 0; localIdx < visibleCats.length; localIdx += 1) {
        const i = viewStart + localIdx;
        let pos = 0;
        let neg = 0;
        for (const entry of visibleEntries) {
          const v = entry.series.data[i] ?? 0;
          if (v >= 0) pos += v;
          else neg += v;
        }
        if (pos > maxSum) maxSum = pos;
        if (neg < minSum) minSum = neg;
      }
      const hi = maxSum === minSum ? maxSum + 1 : maxSum;
      return { minVal: minSum, maxVal: hi, span: hi - minSum || 1 };
    }
    const vals: number[] = [];
    for (const entry of visibleEntries) {
      for (let i = viewStart; i <= viewEnd; i += 1) {
        const v = entry.series.data[i];
        if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
      }
    }
    const rawMax = vals.length > 0 ? Math.max(...vals, 0) : 1;
    const rawMin = vals.length > 0 ? Math.min(...vals, 0) : 0;
    const hi = rawMax === rawMin ? rawMax + 1 : rawMax;
    return { minVal: rawMin, maxVal: hi, span: hi - rawMin || 1 };
  }, [isRadial, isStacked, visibleEntries, visibleCats.length, viewStart, viewEnd]);

  const yFor = (v: number) => padTop + plotH - ((v - minVal) / span) * plotH;
  const xForLocal = (localIdx: number) =>
    padLeft +
    (visibleCats.length <= 1
      ? plotW / 2
      : (localIdx / (visibleCats.length - 1)) * plotW);

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minVal + t * span);

  const rootClasses = [
    "ui-chart",
    animated ? "ui-chart--animated" : "",
    allowZoom ? "ui-chart--zoomable" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const hoveredLocalIdx =
    totalCats > 0 && hoverIdx !== null && hoverIdx >= viewStart && hoverIdx <= viewEnd
      ? hoverIdx - viewStart
      : null;

  const crosshairX =
    !isRadial && hoveredLocalIdx !== null
      ? isBarLike
        ? padLeft + ((hoveredLocalIdx + 0.5) * plotW) / Math.max(1, visibleCats.length)
        : xForLocal(hoveredLocalIdx)
      : null;

  return (
    <div className={rootClasses} style={style} {...rest}>
      {allowZoom && !isRadial && totalCats > 2 ? (
        <div className="ui-chart__toolbar" aria-label="Chart zoom controls">
          <button type="button" className="ui-btn ui-btn--sm" onClick={zoomIn}>
            Zoom in
          </button>
          <button
            type="button"
            className="ui-btn ui-btn--sm"
            disabled={!zoomRange}
            onClick={zoomOut}
          >
            Zoom out
          </button>
          <button
            type="button"
            className="ui-btn ui-btn--sm"
            disabled={!zoomRange}
            onClick={() => setZoomRange(null)}
          >
            Reset
          </button>
        </div>
      ) : null}

      <div className="ui-chart__canvas">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="ui-chart__svg"
          style={{ height, touchAction: "none" }}
          role="img"
          aria-label={`Chart (${type})`}
          onMouseLeave={() => updateHover(null)}
          onPointerDown={handlePanStart}
          onPointerMove={handlePanMove}
          onPointerUp={handlePanEnd}
          onPointerCancel={handlePanEnd}
          onLostPointerCapture={handlePanEnd}
        >
          {isRadial ? (
            (() => {
              const cx = width / 2;
              const cy = height / 2;
              const outerR = Math.max(16, Math.min(width, height) / 2 - 16);
              const innerR = type === "donut" ? outerR * innerRadiusRatio : 0;
              const total = pieSlices[0]?.total ?? 0;
              return (
                <g className="ui-chart__radial">
                  {pieSlices.map((slice) => {
                    if (slice.fraction <= 0) return null;
                    const isHovered = hoveredSlice !== null && hoveredSlice.syncIdx === slice.syncIdx;
                    const r = isHovered ? outerR + 4 : outerR;
                    // Guard full-circle single slice
                    const safeEnd =
                      slice.fraction >= 0.9999 ? slice.startAngle + Math.PI * 1.9999 : slice.endAngle;
                    return (
                      <path
                        key={`${slice.label}-${slice.syncIdx}`}
                        d={buildSlicePath(cx, cy, r, innerR, slice.startAngle, safeEnd)}
                        fill={slice.color}
                        opacity={hoveredSlice === null || isHovered ? 0.94 : 0.55}
                        className="ui-chart__slice"
                        role="button"
                        tabIndex={0}
                        onMouseEnter={() => updateHover(slice.syncIdx)}
                        onClick={() =>
                          onSeriesClick?.({
                            seriesIndex: slice.seriesIndex,
                            seriesName: slice.seriesName,
                            categoryIndex: slice.categoryIndex,
                            category: slice.label,
                            value: slice.value,
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSeriesClick?.({
                              seriesIndex: slice.seriesIndex,
                              seriesName: slice.seriesName,
                              categoryIndex: slice.categoryIndex,
                              category: slice.label,
                              value: slice.value,
                            });
                          }
                        }}
                      />
                    );
                  })}
                  {type === "donut" ? (
                    <text
                      x={cx}
                      y={cy + 5}
                      textAnchor="middle"
                      fill="var(--ui-ink-primary)"
                      fontSize={16}
                      fontWeight={600}
                      fontFamily="var(--ui-mono)"
                    >
                      {Math.round(total * 10) / 10}
                    </text>
                  ) : null}
                </g>
              );
            })()
          ) : (
            <>
              {showGrid
                ? gridTicks.map((val, idx) => {
                    const y = yFor(val);
                    return (
                      <g key={idx}>
                        <line
                          x1={padLeft}
                          y1={y}
                          x2={width - padRight}
                          y2={y}
                          stroke="var(--ui-border-hairline)"
                          strokeDasharray={idx === 0 ? undefined : "3 3"}
                        />
                        <text
                          x={padLeft - 8}
                          y={y + 4}
                          textAnchor="end"
                          fill="var(--ui-ink-muted)"
                          fontSize={10}
                          fontFamily="var(--ui-mono)"
                        >
                          {formatTick(val, span)}
                        </text>
                      </g>
                    );
                  })
                : null}

              {visibleCats.map((cat, localIdx) => {
                const x = isBarLike
                  ? padLeft + ((localIdx + 0.5) * plotW) / Math.max(1, visibleCats.length)
                  : xForLocal(localIdx);
                return (
                  <text
                    key={`${cat}-${localIdx}`}
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    fill="var(--ui-ink-muted)"
                    fontSize={10}
                    fontFamily="var(--ui-font)"
                  >
                    {cat}
                  </text>
                );
              })}

              {crosshairX !== null ? (
                <line
                  x1={crosshairX}
                  y1={padTop}
                  x2={crosshairX}
                  y2={padTop + plotH}
                  className="ui-chart__crosshair"
                />
              ) : null}

              {type === "bar"
                ? visibleEntries.map(({ series: s, originalIndex, color }, vIdx) => {
                    const groupW = plotW / Math.max(1, visibleCats.length);
                    const barW = Math.max(4, (groupW * 0.72) / Math.max(1, visibleEntries.length) - 2);
                    const groupOffset =
                      (groupW - barW * visibleEntries.length - (visibleEntries.length - 1) * 2) / 2;
                    return (
                      <g key={s.name}>
                        {visibleCats.map((cat, localIdx) => {
                          const catIdx = viewStart + localIdx;
                          const val = s.data[catIdx] ?? 0;
                          const x = padLeft + localIdx * groupW + groupOffset + vIdx * (barW + 2);
                          const y = yFor(val);
                          const zeroY = yFor(0);
                          const h = Math.max(1, Math.abs(zeroY - y));
                          return (
                            <rect
                              key={catIdx}
                              x={x}
                              y={Math.min(y, zeroY)}
                              width={barW}
                              height={h}
                              rx={2}
                              fill={color}
                              className="ui-chart__bar"
                              opacity={hoverIdx === null || hoverIdx === catIdx ? 0.92 : 0.45}
                              onMouseEnter={() => updateHover(catIdx)}
                              onClick={() =>
                                onSeriesClick?.({
                                  seriesIndex: originalIndex,
                                  seriesName: s.name,
                                  categoryIndex: catIdx,
                                  category: cat,
                                  value: val,
                                })
                              }
                            />
                          );
                        })}
                      </g>
                    );
                  })
                : type === "stackedBar"
                  ? visibleCats.map((cat, localIdx) => {
                      const catIdx = viewStart + localIdx;
                      const groupW = plotW / Math.max(1, visibleCats.length);
                      const barW = Math.max(8, groupW * 0.62);
                      const x = padLeft + localIdx * groupW + (groupW - barW) / 2;
                      let posAccum = 0;
                      let negAccum = 0;
                      return (
                        <g key={`${cat}-${catIdx}`}>
                          {visibleEntries.map(({ series: s, originalIndex, color }) => {
                            const val = s.data[catIdx] ?? 0;
                            const base = val >= 0 ? posAccum : negAccum;
                            const next = base + val;
                            if (val >= 0) posAccum = next;
                            else negAccum = next;
                            const y1 = yFor(base);
                            const y2 = yFor(next);
                            const h = Math.max(1, Math.abs(y1 - y2));
                            return (
                              <rect
                                key={s.name}
                                x={x}
                                y={Math.min(y1, y2)}
                                width={barW}
                                height={h}
                                rx={1.5}
                                fill={color}
                                className="ui-chart__bar"
                                opacity={hoverIdx === null || hoverIdx === catIdx ? 0.92 : 0.45}
                                onMouseEnter={() => updateHover(catIdx)}
                                onClick={() =>
                                  onSeriesClick?.({
                                    seriesIndex: originalIndex,
                                    seriesName: s.name,
                                    categoryIndex: catIdx,
                                    category: cat,
                                    value: val,
                                  })
                                }
                              />
                            );
                          })}
                        </g>
                      );
                    })
                  : type === "stackedArea"
                    ? (() => {
                        const posTotals = Array.from({ length: visibleCats.length }, () => 0);
                        const negTotals = Array.from({ length: visibleCats.length }, () => 0);
                        return visibleEntries.map(({ series: s, originalIndex, color }) => {
                          const basePts: Point[] = [];
                          const topPts: Point[] = [];
                          visibleCats.forEach((_, localIdx) => {
                            const catIdx = viewStart + localIdx;
                            const val = s.data[catIdx] ?? 0;
                            const x = xForLocal(localIdx);
                            if (val >= 0) {
                              basePts.push({ x, y: yFor(posTotals[localIdx]) });
                              posTotals[localIdx] += val;
                              topPts.push({ x, y: yFor(posTotals[localIdx]) });
                            } else {
                              basePts.push({ x, y: yFor(negTotals[localIdx]) });
                              negTotals[localIdx] += val;
                              topPts.push({ x, y: yFor(negTotals[localIdx]) });
                            }
                          });
                          if (topPts.length === 0) return null;
                          const topD = buildLinePath(topPts, curve);
                          const revBase = [...basePts]
                            .reverse()
                            .map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                            .join(" ");
                          const bandD = `${topD} ${revBase} Z`;
                          return (
                            <g key={s.name}>
                              <path d={bandD} fill={color} fillOpacity={0.22} />
                              <path
                                d={topD}
                                fill="none"
                                stroke={color}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="ui-chart__line"
                              />
                              {topPts.map((p, localIdx) => {
                                const catIdx = viewStart + localIdx;
                                return (
                                  <circle
                                    key={catIdx}
                                    cx={p.x}
                                    cy={p.y}
                                    r={hoverIdx === catIdx ? 4.5 : 2.5}
                                    fill={color}
                                    onMouseEnter={() => updateHover(catIdx)}
                                    onClick={() =>
                                      onSeriesClick?.({
                                        seriesIndex: originalIndex,
                                        seriesName: s.name,
                                        categoryIndex: catIdx,
                                        category: visibleCats[localIdx],
                                        value: s.data[catIdx] ?? 0,
                                      })
                                    }
                                  />
                                );
                              })}
                            </g>
                          );
                        });
                      })()
                    : visibleEntries.map(({ series: s, originalIndex, color }) => {
                        const pts = visibleCats.map((cat, localIdx) => {
                          const catIdx = viewStart + localIdx;
                          const v = s.data[catIdx] ?? 0;
                          return { x: xForLocal(localIdx), y: yFor(v), v, cat, catIdx };
                        });
                        if (pts.length === 0) return null;
                        const d = buildLinePath(pts, curve);
                        const baseY = yFor(0);
                        const areaD = `${d} L${pts[pts.length - 1].x.toFixed(1)},${baseY.toFixed(1)} L${pts[0].x.toFixed(1)},${baseY.toFixed(1)} Z`;
                        return (
                          <g key={s.name}>
                            {type === "area" ? (
                              <path d={areaD} fill={color} fillOpacity={0.14} />
                            ) : null}
                            {type !== "scatter" ? (
                              <path
                                d={d}
                                fill="none"
                                stroke={color}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="ui-chart__line"
                              />
                            ) : null}
                            {pts.map((p) => (
                              <circle
                                key={p.catIdx}
                                cx={p.x}
                                cy={p.y}
                                r={type === "scatter" ? (hoverIdx === p.catIdx ? 6 : 4) : hoverIdx === p.catIdx ? 4.5 : 2.5}
                                fill={color}
                                className="ui-chart__point"
                                onMouseEnter={() => updateHover(p.catIdx)}
                                onClick={() =>
                                  onSeriesClick?.({
                                    seriesIndex: originalIndex,
                                    seriesName: s.name,
                                    categoryIndex: p.catIdx,
                                    category: p.cat,
                                    value: p.v,
                                  })
                                }
                              />
                            ))}
                          </g>
                        );
                      })}

              {!isBarLike && visibleCats.length > 0
                ? visibleCats.map((cat, localIdx) => {
                    const catIdx = viewStart + localIdx;
                    const cx = xForLocal(localIdx);
                    const prevX = localIdx > 0 ? xForLocal(localIdx - 1) : padLeft;
                    const nextX =
                      localIdx < visibleCats.length - 1 ? xForLocal(localIdx + 1) : padLeft + plotW;
                    const bandLeft = localIdx === 0 ? padLeft : (prevX + cx) / 2;
                    const bandRight =
                      localIdx === visibleCats.length - 1 ? padLeft + plotW : (cx + nextX) / 2;
                    return (
                      <rect
                        key={`hover-${cat}-${catIdx}`}
                        x={bandLeft}
                        y={padTop}
                        width={Math.max(1, bandRight - bandLeft)}
                        height={plotH}
                        fill="transparent"
                        style={{ pointerEvents: "none" }}
                        onMouseEnter={() => updateHover(catIdx)}
                      />
                    );
                  })
                : null}
            </>
          )}
        </svg>

        {hoverIdx !== null ? (
          isRadial && hoveredSlice ? (
            <div className="ui-chart__tooltip">
              <div className="ui-chart__tooltip-title">{hoveredSlice.label}</div>
              <div className="ui-chart__tooltip-row">
                <span
                  className="ui-chart__tooltip-dot"
                  style={{ background: hoveredSlice.color }}
                />
                <strong className="ui-chart__tooltip-val">
                  {hoveredSlice.value} ({Math.round(hoveredSlice.fraction * 100)}%)
                </strong>
              </div>
            </div>
          ) : !isRadial && categories[hoverIdx] !== undefined ? (
            <div className="ui-chart__tooltip">
              <div className="ui-chart__tooltip-title">{categories[hoverIdx]}</div>
              {visibleEntries.map(({ series: s, color }) => (
                <div key={s.name} className="ui-chart__tooltip-row">
                  <span className="ui-chart__tooltip-dot" style={{ background: color }} />
                  <span>{s.name}:</span>
                  <strong className="ui-chart__tooltip-val">{s.data[hoverIdx] ?? "—"}</strong>
                </div>
              ))}
            </div>
          ) : null
        ) : null}
      </div>

      {showLegend && series.length > 0 ? (
        <div className="ui-chart__legend">
          {series.map((s, idx) => {
            const isHidden = Boolean(hiddenSeries[idx]);
            return (
              <button
                key={s.name}
                type="button"
                aria-pressed={!isHidden}
                onClick={() => toggleSeries(idx)}
                className={`ui-chart__legend-item ${isHidden ? "ui-chart__legend-item--hidden" : ""}`.trim()}
              >
                <span
                  className="ui-chart__legend-dot"
                  style={{ background: s.color ?? PALETTE[idx % PALETTE.length] }}
                />
                {s.name}
              </button>
            );
          })}
        </div>
      ) : null}

      <table className={showDataTable ? "ui-chart__table" : "ui-sr-only"}>
        <caption>Chart data summary</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            {series.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((cat, idx) => (
            <tr key={`${cat}-${idx}`}>
              <th scope="row">{cat}</th>
              {series.map((s) => (
                <td key={s.name}>{s.data[idx] ?? "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
