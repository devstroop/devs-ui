import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from "react";

export type ChartType =
  | "line"
  | "area"
  | "bar"
  | "column"
  | "horizontalBar"
  | "horizontalStackedBar"
  | "horizontalFullStackedBar"
  | "stackedBar"
  | "fullStackedBar"
  | "stackedArea"
  | "fullStackedArea"
  | "stackedLine"
  | "fullStackedLine"
  | "scatter"
  | "scatterLine"
  | "bubble"
  | "waterfall"
  | "horizontalWaterfall"
  | "rangeArea"
  | "rangeStepArea"
  | "rangeColumn"
  | "rangeBar"
  | "histogram"
  | "pareto"
  | "highLow"
  | "bullet"
  | "candlestick"
  | "ohlc"
  | "boxPlot"
  | "funnel"
  | "pyramid"
  | "pie"
  | "donut";

export type ChartCurve = "linear" | "smooth" | "step";

export type ChartLegendPosition = "top" | "bottom" | "left" | "right";

export type ChartSampling = "none" | "minmax";

export interface ChartLoadDataEvent {
  start: number;
  end: number;
  width: number;
}

export interface ChartAxisConfig {
  title?: string;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (value: number) => string;
  labelRotation?: number;
  showGrid?: boolean;
  /** Value axis scale mode (Y-axis on vertical charts, X-axis on horizontal charts). */
  scale?: "linear" | "log";
  /** Invert value axis direction (top-to-bottom on vertical charts, right-to-left on horizontal). */
  inverted?: boolean;
  /** Value (yAxis) or category index (xAxis) where the perpendicular axis crosses. */
  crossing?: number;
}

export interface ChartReferenceLine {
  value: number;
  label?: string;
  color?: string;
  dashed?: boolean;
}

export interface ChartReferenceBand {
  from: number;
  to: number;
  label?: string;
  color?: string;
  opacity?: number;
}

export interface ChartAnnotation {
  /** Category index (0-based) for annotation placement. */
  categoryIndex: number;
  /** Value on the primary Y-axis for annotation placement. */
  value: number;
  /** Text label rendered near the annotated point. */
  label: string;
  color?: string;
}

export interface ChartSeries {
  name: string;
  color?: string;
  data: number[];
  /** Optional bubble radii values (used when type="bubble"). */
  sizes?: number[];
  /** Optional low values (rangeArea, rangeColumn, rangeBar, candlestick, ohlc, boxPlot). */
  low?: number[];
  /** Optional high values (rangeArea, rangeColumn, rangeBar, candlestick, ohlc, boxPlot). */
  high?: number[];
  /** Optional open values (candlestick, ohlc). */
  open?: number[];
  /** Optional close values (candlestick, ohlc). */
  close?: number[];
  /** Optional quartile/median values (boxPlot). */
  q1?: number[];
  median?: number[];
  q3?: number[];
  /** Optional target values (bullet). */
  target?: number[];
  /** Target value axis: 0 = primary left axis (default), 1 = secondary right axis (yAxis2). */
  yAxisIndex?: 0 | 1;
}

export interface ChartClickEvent {
  seriesIndex: number;
  seriesName: string;
  categoryIndex: number;
  category: string;
  value: number;
}

export interface ChartTooltipInfo {
  categoryIndex: number;
  category: string;
  entries: Array<{
    seriesName: string;
    color: string;
    value: number | undefined;
  }>;
  slice?: {
    label: string;
    value: number;
    fraction: number;
    color: string;
  };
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
  legendPosition?: ChartLegendPosition;
  showGrid?: boolean;
  showDataLabels?: boolean;
  showDataTable?: boolean;
  animated?: boolean;
  allowZoom?: boolean;
  /** Downsample dense line/area series using min/max/first/last per pixel bucket. */
  sampling?: ChartSampling;
  /** Called whenever the visible range or plot width changes (for remote/lazy loading). */
  onLoadData?: (event: ChartLoadDataEvent) => void;
  /** Called when the user zooms or resets the chart window. */
  onZoomChange?: (range: [number, number] | null) => void;
  syncGroup?: string;
  xAxis?: ChartAxisConfig;
  yAxis?: ChartAxisConfig;
  /** Optional secondary (right-side) Y-axis configuration. */
  yAxis2?: ChartAxisConfig;
  referenceLines?: ChartReferenceLine[];
  referenceBands?: ChartReferenceBand[];
  /** Optional point callout annotations plotted in data coordinates. */
  annotations?: ChartAnnotation[];
  showTrendLine?: boolean;
  movingAverageWindow?: number;
  showMeanLine?: boolean;
  showMedianLine?: boolean;
  showModeLine?: boolean;
  renderTooltip?: (info: ChartTooltipInfo) => ReactNode;
  semiCircle?: boolean;
  padAngle?: number;
  cornerRadius?: number;
  centerLabel?: ReactNode;
  onSeriesClick?: (event: ChartClickEvent) => void;
  onLegendClick?: (seriesIndex: number, series: ChartSeries, visible: boolean) => void;
}

const PALETTE = [
  "var(--dx-series-1)",
  "var(--dx-series-2)",
  "var(--dx-series-3)",
  "var(--dx-series-4)",
  "var(--dx-series-5)",
  "var(--dx-series-6)",
  "var(--dx-series-7)",
  "var(--dx-series-8)",
  "var(--dx-series-9)",
  "var(--dx-series-10)",
  "var(--dx-series-11)",
  "var(--dx-series-12)",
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

function formatTick(val: number, span: number, formatter?: (v: number) => string): string {
  if (formatter) return formatter(val);
  if (span < 2) return String(Number(val.toFixed(2)));
  if (span < 10) return String(Number(val.toFixed(1)));
  return String(Math.round(val));
}

interface Point {
  x: number;
  y: number;
}

function downsampleMinMax<T extends { x: number; y: number }>(pts: T[], maxBuckets: number): T[] {
  if (pts.length <= maxBuckets * 4 || maxBuckets < 1) return pts;
  const bucketSize = pts.length / maxBuckets;
  const out: T[] = [];
  for (let b = 0; b < maxBuckets; b += 1) {
    const start = Math.floor(b * bucketSize);
    const end = Math.min(pts.length, Math.floor((b + 1) * bucketSize));
    if (start >= end) continue;
    let minIdx = start;
    let maxIdx = start;
    for (let i = start + 1; i < end; i += 1) {
      if (pts[i].y < pts[minIdx].y) minIdx = i;
      if (pts[i].y > pts[maxIdx].y) maxIdx = i;
    }
    const indices = new Set<number>([start, minIdx, maxIdx, end - 1]);
    const sorted = Array.from(indices).sort((a, c) => a - c);
    for (const idx of sorted) out.push(pts[idx]);
  }
  return out;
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
  cornerRadius = 0,
): string {
  const sweep = endAngle - startAngle;
  const largeArc = sweep > Math.PI ? 1 : 0;
  const x1 = cx + outerR * Math.cos(startAngle);
  const y1 = cy + outerR * Math.sin(startAngle);
  const x2 = cx + outerR * Math.cos(endAngle);
  const y2 = cy + outerR * Math.sin(endAngle);

  if (innerR <= 0) {
    if (cornerRadius > 0) {
      return `M${cx.toFixed(1)},${cy.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} A${outerR.toFixed(1)},${outerR.toFixed(1)} 0 ${largeArc} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`;
    }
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
  legendPosition = "bottom",
  showGrid = true,
  showDataLabels = false,
  showDataTable = false,
  animated = true,
  allowZoom = false,
  sampling = "none",
  onLoadData,
  onZoomChange,
  syncGroup,
  xAxis,
  yAxis,
  yAxis2,
  referenceLines,
  referenceBands,
  annotations,
  showTrendLine = false,
  movingAverageWindow,
  showMeanLine = false,
  showMedianLine = false,
  showModeLine = false,
  renderTooltip,
  semiCircle = false,
  padAngle = 0,
  cornerRadius = 0,
  centerLabel,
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
  const isFunnel = type === "funnel" || type === "pyramid";
  const isHorizontal =
    type === "horizontalBar" ||
    type === "horizontalStackedBar" ||
    type === "horizontalFullStackedBar" ||
    type === "horizontalWaterfall" ||
    type === "rangeBar" ||
    type === "bullet";
  const isFullStacked =
    type === "fullStackedBar" ||
    type === "horizontalFullStackedBar" ||
    type === "fullStackedArea" ||
    type === "fullStackedLine";
  const isStacked =
    type === "stackedBar" ||
    type === "horizontalStackedBar" ||
    type === "horizontalFullStackedBar" ||
    type === "stackedArea" ||
    type === "fullStackedBar" ||
    type === "fullStackedArea" ||
    type === "stackedLine" ||
    type === "fullStackedLine";
  const isBarLike =
    type === "bar" ||
    type === "column" ||
    type === "stackedBar" ||
    type === "fullStackedBar" ||
    type === "waterfall" ||
    type === "rangeColumn" ||
    type === "histogram" ||
    type === "pareto" ||
    type === "highLow" ||
    type === "candlestick" ||
    type === "ohlc" ||
    type === "boxPlot";
  const resolvedShowGrid = yAxis?.showGrid ?? showGrid;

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
    if (!el || !allowZoom || isRadial || isFunnel || totalCats <= 2) return;
    const onWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      if (e.deltaY < 0) zoomIn();
      else zoomOut();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [allowZoom, isRadial, isFunnel, totalCats, zoomIn, zoomOut]);

  const hasSecondaryAxis =
    !isRadial &&
    !isFunnel &&
    !isHorizontal &&
    (Boolean(yAxis2) ||
      type === "pareto" ||
      visibleEntries.some((entry) => entry.series.yAxisIndex === 1));
  const padLeft = isHorizontal ? 82 : yAxis?.title ? 62 : 46;
  const padRight = hasSecondaryAxis ? (yAxis2?.title ? 62 : 46) : 18;
  const padTop = 18;
  const padBottom = xAxis?.title ? 46 : xAxis?.labelRotation ? 44 : 30;
  const plotW = Math.max(20, width - padLeft - padRight);
  const plotH = Math.max(20, height - padTop - padBottom);

  const onLoadDataRef = useRef(onLoadData);
  onLoadDataRef.current = onLoadData;
  useEffect(() => {
    onLoadDataRef.current?.({ start: viewStart, end: viewEnd, width: plotW });
  }, [viewStart, viewEnd, plotW]);

  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;
  useEffect(() => {
    onZoomChangeRef.current?.(zoomRange);
  }, [zoomRange]);

  const handlePanStart = (e: PointerEvent<SVGSVGElement>) => {
    if (!allowZoom || !zoomRange || isRadial || isFunnel) return;
    try {
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    panStartXRef.current = e.clientX;
    panStartRangeRef.current = zoomRange;
  };

  const handleSurfacePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (allowZoom && panStartXRef.current !== null && panStartRangeRef.current) {
      const dx = e.clientX - panStartXRef.current;
      const [s0, e0] = panStartRangeRef.current;
      const windowSize = e0 - s0;
      const stepPx = Math.max(20, (width - 60) / Math.max(1, windowSize + 1));
      const shift = -Math.round(dx / stepPx);
      if (shift === 0) return;
      const nextStart = Math.max(0, Math.min(totalCats - 1 - windowSize, s0 + shift));
      setZoomRange([nextStart, nextStart + windowSize]);
      return;
    }
    if (isRadial || isFunnel || isBarLike || isHorizontal || visibleCats.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * width;
    const svgY = ((e.clientY - rect.top) / rect.height) * height;
    if (svgX < padLeft || svgX > padLeft + plotW || svgY < padTop || svgY > padTop + plotH) {
      if (hoverIdx !== null) updateHover(null);
      return;
    }
    const localIdx =
      visibleCats.length <= 1
        ? 0
        : Math.max(
            0,
            Math.min(
              visibleCats.length - 1,
              Math.round(((svgX - padLeft) / plotW) * (visibleCats.length - 1)),
            ),
          );
    const catIdx = viewStart + localIdx;
    if (hoverIdx !== catIdx) updateHover(catIdx);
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

  // --- Pie / Donut / Funnel rendering ---
  const pieSlices = useMemo(() => {
    if (!isRadial && !isFunnel) return [];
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
    const startBase = semiCircle ? -Math.PI : -Math.PI / 2;
    const totalSweep = semiCircle ? Math.PI : Math.PI * 2;
    const gapRad = (padAngle * Math.PI) / 180;
    let cursor = startBase;
    return rawItems.map((item, idx) => {
      const fraction = total > 0 ? item.value / total : 0;
      const sliceSweep = fraction * totalSweep;
      const startAngle = cursor + Math.min(gapRad / 2, sliceSweep * 0.25);
      const endAngle = cursor + sliceSweep - Math.min(gapRad / 2, sliceSweep * 0.25);
      cursor += sliceSweep;
      const syncIdx = singleSeriesMode ? item.categoryIndex : item.seriesIndex;
      return { ...item, idx, syncIdx, fraction, startAngle, endAngle, total };
    });
  }, [isRadial, isFunnel, series, categories, visibleEntries, hiddenSeries, semiCircle, padAngle]);

  const hoveredSlice = useMemo(
    () =>
      (isRadial || isFunnel) && hoverIdx !== null
        ? pieSlices.find((s) => s.syncIdx === hoverIdx) ?? null
        : null,
    [isRadial, isFunnel, hoverIdx, pieSlices],
  );

  // --- Waterfall steps ---
  const waterfallSteps = useMemo(() => {
    if ((type !== "waterfall" && type !== "horizontalWaterfall") || visibleEntries.length === 0) return [];
    const s = visibleEntries[0];
    let running = 0;
    return visibleCats.map((cat, localIdx) => {
      const catIdx = viewStart + localIdx;
      const val = s.series.data[catIdx] ?? 0;
      const start = running;
      const end = running + val;
      running = end;
      return { cat, catIdx, val, start, end, seriesIndex: s.originalIndex, seriesName: s.series.name };
    });
  }, [type, visibleEntries, visibleCats, viewStart]);

  // --- Cartesian calculations ---
  const { minVal, maxVal, span } = useMemo(() => {
    if (isRadial || isFunnel || visibleEntries.length === 0 || visibleCats.length === 0) {
      return { minVal: 0, maxVal: 1, span: 1 };
    }
    if (isFullStacked) {
      return { minVal: 0, maxVal: 100, span: 100 };
    }
    if (type === "waterfall" || type === "horizontalWaterfall") {
      let lo = 0;
      let hi = 0;
      for (const st of waterfallSteps) {
        lo = Math.min(lo, st.start, st.end);
        hi = Math.max(hi, st.start, st.end);
      }
      const finalMin = yAxis?.min ?? lo;
      const finalMax = yAxis?.max ?? (hi === finalMin ? finalMin + 1 : hi);
      return { minVal: finalMin, maxVal: finalMax, span: finalMax - finalMin || 1 };
    }
    const primaryEntries =
      hasSecondaryAxis && visibleEntries.some((entry) => entry.series.yAxisIndex !== 1)
        ? visibleEntries.filter((entry) => entry.series.yAxisIndex !== 1)
        : visibleEntries;
    let rawMin = 0;
    let rawMax = 1;
    if (isStacked) {
      let maxSum = 0;
      let minSum = 0;
      for (let localIdx = 0; localIdx < visibleCats.length; localIdx += 1) {
        const i = viewStart + localIdx;
        let pos = 0;
        let neg = 0;
        for (const entry of primaryEntries) {
          const v = entry.series.data[i] ?? 0;
          if (v >= 0) pos += v;
          else neg += v;
        }
        if (pos > maxSum) maxSum = pos;
        if (neg < minSum) minSum = neg;
      }
      rawMin = minSum;
      rawMax = maxSum === minSum ? maxSum + 1 : maxSum;
    } else {
      const vals: number[] = [];
      for (const entry of primaryEntries) {
        const s = entry.series;
        for (let i = viewStart; i <= viewEnd; i += 1) {
          for (const v of [s.data[i], s.low?.[i], s.high?.[i], s.open?.[i], s.close?.[i], s.q1?.[i], s.median?.[i], s.q3?.[i], s.target?.[i]]) {
            if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
          }
        }
      }
      rawMax = vals.length > 0 ? Math.max(...vals, 0) : 1;
      rawMin = vals.length > 0 ? Math.min(...vals, 0) : 0;
      if (rawMax === rawMin) rawMax = rawMin + 1;
    }
    if (referenceLines) {
      for (const rl of referenceLines) {
        if (Number.isFinite(rl.value)) {
          rawMin = Math.min(rawMin, rl.value);
          rawMax = Math.max(rawMax, rl.value);
        }
      }
    }
    if (referenceBands) {
      for (const rb of referenceBands) {
        if (Number.isFinite(rb.from)) {
          rawMin = Math.min(rawMin, rb.from);
          rawMax = Math.max(rawMax, rb.from);
        }
        if (Number.isFinite(rb.to)) {
          rawMin = Math.min(rawMin, rb.to);
          rawMax = Math.max(rawMax, rb.to);
        }
      }
    }
    if (typeof yAxis?.crossing === "number" && Number.isFinite(yAxis.crossing)) {
      rawMin = Math.min(rawMin, yAxis.crossing);
      rawMax = Math.max(rawMax, yAxis.crossing);
    }
    if (rawMax === rawMin) rawMax = rawMin + 1;
    const finalMin = yAxis?.min ?? rawMin;
    const finalMax = yAxis?.max ?? rawMax;
    return { minVal: finalMin, maxVal: finalMax, span: finalMax - finalMin || 1 };
  }, [
    isRadial,
    isFunnel,
    isFullStacked,
    isStacked,
    hasSecondaryAxis,
    type,
    waterfallSteps,
    visibleEntries,
    visibleCats.length,
    viewStart,
    viewEnd,
    yAxis?.min,
    yAxis?.max,
    yAxis?.crossing,
    referenceLines,
    referenceBands,
  ]);

  const { minVal2, maxVal2, span2 } = useMemo(() => {
    if (!hasSecondaryAxis) return { minVal2: 0, maxVal2: 1, span2: 1 };
    if (type === "pareto") {
      return { minVal2: 0, maxVal2: 100, span2: 100 };
    }
    const secEntries = visibleEntries.filter((entry) => entry.series.yAxisIndex === 1);
    const sourceEntries = secEntries.length > 0 ? secEntries : visibleEntries;
    const vals: number[] = [];
    for (const entry of sourceEntries) {
      const s = entry.series;
      for (let i = viewStart; i <= viewEnd; i += 1) {
        const v = s.data[i];
        if (typeof v === "number" && Number.isFinite(v)) vals.push(v);
      }
    }
    let rawMax = vals.length > 0 ? Math.max(...vals, 0) : 1;
    let rawMin = vals.length > 0 ? Math.min(...vals, 0) : 0;
    if (rawMax === rawMin) rawMax = rawMin + 1;
    const finalMin = yAxis2?.min ?? rawMin;
    const finalMax = yAxis2?.max ?? rawMax;
    return { minVal2: finalMin, maxVal2: finalMax, span2: finalMax - finalMin || 1 };
  }, [hasSecondaryAxis, type, visibleEntries, viewStart, viewEnd, yAxis2?.min, yAxis2?.max]);

  const isLogScale = yAxis?.scale === "log" && !isFullStacked;
  const isInverted = Boolean(yAxis?.inverted);
  const logMin = isLogScale ? Math.max(0.0001, minVal > 0 ? minVal : 1) : 1;
  const logMax = isLogScale ? Math.max(logMin * 10, maxVal > logMin ? maxVal : logMin * 10) : 10;
  const logSpan = isLogScale ? Math.log10(logMax) - Math.log10(logMin) || 1 : 1;

  const isLogScale2 = yAxis2?.scale === "log" && type !== "pareto";
  const isInverted2 = Boolean(yAxis2?.inverted);
  const logMin2 = isLogScale2 ? Math.max(0.0001, minVal2 > 0 ? minVal2 : 1) : 1;
  const logMax2 = isLogScale2 ? Math.max(logMin2 * 10, maxVal2 > logMin2 ? maxVal2 : logMin2 * 10) : 10;
  const logSpan2 = isLogScale2 ? Math.log10(logMax2) - Math.log10(logMin2) || 1 : 1;

  const valueFraction = (v: number): number => {
    let frac: number;
    if (isLogScale) {
      const clamped = Math.max(logMin, Math.min(logMax, v > 0 ? v : logMin));
      frac = (Math.log10(clamped) - Math.log10(logMin)) / logSpan;
    } else {
      frac = (v - minVal) / span;
    }
    return isInverted ? 1 - frac : frac;
  };

  const valueFraction2 = (v: number): number => {
    let frac: number;
    if (isLogScale2) {
      const clamped = Math.max(logMin2, Math.min(logMax2, v > 0 ? v : logMin2));
      frac = (Math.log10(clamped) - Math.log10(logMin2)) / logSpan2;
    } else {
      frac = (v - minVal2) / span2;
    }
    return isInverted2 ? 1 - frac : frac;
  };

  const yFor = (v: number) => padTop + plotH - valueFraction(v) * plotH;
  const yFor2 = (v: number) => padTop + plotH - valueFraction2(v) * plotH;
  const yForSeries = (v: number, yAxisIndex?: 0 | 1) =>
    hasSecondaryAxis && yAxisIndex === 1 && type !== "pareto" ? yFor2(v) : yFor(v);
  const xForValue = (v: number) => padLeft + valueFraction(v) * plotW;
  const xForLocal = (localIdx: number) =>
    padLeft +
    (visibleCats.length <= 1
      ? plotW / 2
      : (localIdx / (visibleCats.length - 1)) * plotW);

  const gridTicks = useMemo(() => {
    if (isLogScale) {
      const startPow = Math.floor(Math.log10(logMin));
      const endPow = Math.ceil(Math.log10(logMax));
      const ticks: number[] = [];
      for (let p = startPow; p <= endPow && ticks.length < 12; p += 1) {
        const val = Math.pow(10, p);
        if (val >= logMin * 0.999 && val <= logMax * 1.001) ticks.push(val);
      }
      return ticks.length >= 2 ? ticks : [logMin, logMax];
    }
    if (yAxis?.step && yAxis.step > 0) {
      const ticks: number[] = [];
      const countLimit = 20;
      for (let v = minVal; v <= maxVal + yAxis.step * 0.001 && ticks.length < countLimit; v += yAxis.step) {
        ticks.push(Number(v.toFixed(6)));
      }
      return ticks.length > 0 ? ticks : [minVal, maxVal];
    }
    return [0, 0.25, 0.5, 0.75, 1].map((t) => minVal + t * span);
  }, [isLogScale, logMin, logMax, minVal, maxVal, span, yAxis?.step]);

  const gridTicks2 = useMemo(() => {
    if (!hasSecondaryAxis) return [];
    if (type === "pareto") return [0, 25, 50, 75, 100];
    if (isLogScale2) {
      const startPow = Math.floor(Math.log10(logMin2));
      const endPow = Math.ceil(Math.log10(logMax2));
      const ticks: number[] = [];
      for (let p = startPow; p <= endPow && ticks.length < 12; p += 1) {
        const val = Math.pow(10, p);
        if (val >= logMin2 * 0.999 && val <= logMax2 * 1.001) ticks.push(val);
      }
      return ticks.length >= 2 ? ticks : [logMin2, logMax2];
    }
    if (yAxis2?.step && yAxis2.step > 0) {
      const ticks: number[] = [];
      for (let v = minVal2; v <= maxVal2 + yAxis2.step * 0.001 && ticks.length < 20; v += yAxis2.step) {
        ticks.push(Number(v.toFixed(6)));
      }
      return ticks.length > 0 ? ticks : [minVal2, maxVal2];
    }
    return [0, 0.25, 0.5, 0.75, 1].map((t) => minVal2 + t * span2);
  }, [hasSecondaryAxis, type, isLogScale2, logMin2, logMax2, minVal2, maxVal2, span2, yAxis2?.step]);

  const formatY2 = (val: number) =>
    type === "pareto"
      ? `${Math.round(val)}%`
      : formatTick(val, span2, yAxis2?.formatValue);

  const analytics = useMemo(() => {
    if (
      isRadial ||
      isFunnel ||
      isHorizontal ||
      type === "waterfall" ||
      visibleEntries.length === 0 ||
      visibleCats.length === 0
    ) {
      return null;
    }
    if (!showTrendLine && !showMeanLine && !showMedianLine && !showModeLine && !(movingAverageWindow && movingAverageWindow >= 2)) {
      return null;
    }
    const primary = visibleEntries[0].series;
    const points: Array<{ localIdx: number; value: number }> = [];
    for (let localIdx = 0; localIdx < visibleCats.length; localIdx += 1) {
      const v = primary.data[viewStart + localIdx];
      if (typeof v === "number" && Number.isFinite(v)) {
        points.push({ localIdx, value: v });
      }
    }
    if (points.length === 0) return null;

    const mean = points.reduce((sum, p) => sum + p.value, 0) / points.length;
    const sorted = points.map((p) => p.value).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

    const counts = new Map<number, number>();
    let mode = points[0].value;
    let bestCount = 0;
    for (const p of points) {
      const c = (counts.get(p.value) ?? 0) + 1;
      counts.set(p.value, c);
      if (c > bestCount) {
        bestCount = c;
        mode = p.value;
      }
    }

    let trend: { x0: number; y0: number; x1: number; y1: number } | null = null;
    if (showTrendLine && points.length >= 2) {
      const n = points.length;
      const sumX = points.reduce((s, p) => s + p.localIdx, 0);
      const sumY = points.reduce((s, p) => s + p.value, 0);
      const sumXY = points.reduce((s, p) => s + p.localIdx * p.value, 0);
      const sumXX = points.reduce((s, p) => s + p.localIdx * p.localIdx, 0);
      const denom = n * sumXX - sumX * sumX;
      if (denom !== 0) {
        const slope = (n * sumXY - sumX * sumY) / denom;
        const intercept = (sumY - slope * sumX) / n;
        const lastIdx = visibleCats.length - 1;
        trend = { x0: 0, y0: intercept, x1: lastIdx, y1: slope * lastIdx + intercept };
      }
    }

    let movingAvg: Array<{ localIdx: number; value: number }> = [];
    if (movingAverageWindow && movingAverageWindow >= 2) {
      const w = Math.floor(movingAverageWindow);
      movingAvg = points.map((_, idx) => {
        const start = Math.max(0, idx - w + 1);
        const slice = points.slice(start, idx + 1);
        const avg = slice.reduce((s, p) => s + p.value, 0) / slice.length;
        return { localIdx: points[idx].localIdx, value: avg };
      });
    }

    return { mean, median, mode, trend, movingAvg };
  }, [
    isRadial,
    isFunnel,
    isHorizontal,
    type,
    visibleEntries,
    visibleCats.length,
    viewStart,
    showTrendLine,
    showMeanLine,
    showMedianLine,
    showModeLine,
    movingAverageWindow,
  ]);

  const maxBubbleSize = useMemo(() => {
    if (type !== "bubble") return 1;
    let hi = 1;
    for (const entry of visibleEntries) {
      const sizes = entry.series.sizes ?? entry.series.data;
      for (const sz of sizes) {
        if (Number.isFinite(sz) && Math.abs(sz) > hi) hi = Math.abs(sz);
      }
    }
    return hi;
  }, [type, visibleEntries]);

  const rootClasses = [
    "dx-chart",
    `dx-chart--legend-${legendPosition}`,
    animated ? "dx-chart--animated" : "",
    allowZoom ? "dx-chart--zoomable" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const hoveredLocalIdx =
    totalCats > 0 && hoverIdx !== null && hoverIdx >= viewStart && hoverIdx <= viewEnd
      ? hoverIdx - viewStart
      : null;

  const crosshairX =
    !isRadial && !isFunnel && !isHorizontal && hoveredLocalIdx !== null
      ? isBarLike
        ? padLeft + ((hoveredLocalIdx + 0.5) * plotW) / Math.max(1, visibleCats.length)
        : xForLocal(hoveredLocalIdx)
      : null;

  const formatY = (val: number) =>
    isFullStacked
      ? `${Math.round(val)}%`
      : formatTick(val, span, yAxis?.formatValue);

  const tooltipNode = (() => {
    if (hoverIdx === null) return null;
    if ((isRadial || isFunnel) && hoveredSlice) {
      const info: ChartTooltipInfo = {
        categoryIndex: hoveredSlice.categoryIndex,
        category: hoveredSlice.label,
        entries: [
          {
            seriesName: hoveredSlice.seriesName,
            color: hoveredSlice.color,
            value: hoveredSlice.value,
          },
        ],
        slice: {
          label: hoveredSlice.label,
          value: hoveredSlice.value,
          fraction: hoveredSlice.fraction,
          color: hoveredSlice.color,
        },
      };
      if (renderTooltip) return renderTooltip(info);
      return (
        <div className="dx-chart__tooltip">
          <div className="dx-chart__tooltip-title">{hoveredSlice.label}</div>
          <div className="dx-chart__tooltip-row">
            <span className="dx-chart__tooltip-dot" style={{ background: hoveredSlice.color }} />
            <strong className="dx-chart__tooltip-val">
              {yAxis?.formatValue ? yAxis.formatValue(hoveredSlice.value) : hoveredSlice.value} (
              {Math.round(hoveredSlice.fraction * 100)}%)
            </strong>
          </div>
        </div>
      );
    }
    if (!isRadial && !isFunnel && categories[hoverIdx] !== undefined) {
      const info: ChartTooltipInfo = {
        categoryIndex: hoverIdx,
        category: categories[hoverIdx],
        entries: visibleEntries.map(({ series: s, color }) => ({
          seriesName: s.name,
          color,
          value: s.data[hoverIdx],
        })),
      };
      if (renderTooltip) return renderTooltip(info);
      return (
        <div className="dx-chart__tooltip">
          <div className="dx-chart__tooltip-title">{categories[hoverIdx]}</div>
          {visibleEntries.map(({ series: s, color }) => {
            const rawVal = s.data[hoverIdx];
            const displayVal =
              rawVal === undefined
                ? "—"
                : yAxis?.formatValue
                  ? yAxis.formatValue(rawVal)
                  : rawVal;
            return (
              <div key={s.name} className="dx-chart__tooltip-row">
                <span className="dx-chart__tooltip-dot" style={{ background: color }} />
                <span>{s.name}:</span>
                <strong className="dx-chart__tooltip-val">{displayVal}</strong>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  })();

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
    <div className={rootClasses} style={style} {...rest}>
      {allowZoom && !isRadial && !isFunnel && totalCats > 2 ? (
        <div className="dx-chart__toolbar" aria-label="Chart zoom controls">
          <button type="button" className="dx-btn dx-btn--sm" onClick={zoomIn}>
            Zoom in
          </button>
          <button
            type="button"
            className="dx-btn dx-btn--sm"
            disabled={!zoomRange}
            onClick={zoomOut}
          >
            Zoom out
          </button>
          <button
            type="button"
            className="dx-btn dx-btn--sm"
            disabled={!zoomRange}
            onClick={() => setZoomRange(null)}
          >
            Reset
          </button>
        </div>
      ) : null}

      <div className="dx-chart__body">
        {legendPosition === "top" || legendPosition === "left" ? legendNode : null}

        <div className="dx-chart__canvas">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${width} ${height}`}
            className="dx-chart__svg"
            style={{
              height,
              touchAction: allowZoom && !isRadial && !isFunnel && zoomRange !== null ? "none" : "pan-y",
            }}
            role={(isRadial || isFunnel) && onSeriesClick ? "group" : "img"}
            aria-label={`Chart (${type})`}
            data-sampling={sampling}
            onMouseLeave={() => updateHover(null)}
            onPointerLeave={() => updateHover(null)}
            onPointerDown={handlePanStart}
            onPointerMove={handleSurfacePointerMove}
            onPointerUp={handlePanEnd}
            onPointerCancel={handlePanEnd}
            onLostPointerCapture={handlePanEnd}
          >
            {isRadial ? (
              (() => {
                const cx = width / 2;
                const cy = semiCircle ? height * 0.82 : height / 2;
                const outerR = semiCircle
                  ? Math.max(24, Math.min(width / 2 - 20, height * 0.72))
                  : Math.max(16, Math.min(width, height) / 2 - 16);
                const innerR = type === "donut" ? outerR * innerRadiusRatio : 0;
                const total = pieSlices[0]?.total ?? 0;
                return (
                  <g className="dx-chart__radial">
                    {pieSlices.map((slice) => {
                      if (slice.fraction <= 0) return null;
                      const isHovered = hoveredSlice !== null && hoveredSlice.syncIdx === slice.syncIdx;
                      const r = isHovered ? outerR + 4 : outerR;
                      const safeEnd =
                        !semiCircle && slice.fraction >= 0.9999
                          ? slice.startAngle + Math.PI * 1.9999
                          : slice.endAngle;
                      if (safeEnd <= slice.startAngle) return null;
                      const midAngle = (slice.startAngle + safeEnd) / 2;
                      const labelR = innerR > 0 ? (r + innerR) / 2 : r * 0.65;
                      return (
                        <g key={`${slice.label}-${slice.syncIdx}`}>
                          <path
                            d={buildSlicePath(cx, cy, r, innerR, slice.startAngle, safeEnd, cornerRadius)}
                            fill={slice.color}
                            opacity={hoveredSlice === null || isHovered ? 0.94 : 0.55}
                            stroke={cornerRadius > 0 ? slice.color : undefined}
                            strokeWidth={cornerRadius > 0 ? Math.min(4, cornerRadius) : undefined}
                            strokeLinejoin={cornerRadius > 0 ? "round" : undefined}
                            className="dx-chart__slice"
                            role={onSeriesClick ? "button" : undefined}
                            tabIndex={onSeriesClick ? 0 : undefined}
                            aria-label={onSeriesClick ? `${slice.label}: ${slice.value}` : undefined}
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
                          {showDataLabels && slice.fraction > 0.05 ? (
                            <text
                              x={cx + labelR * Math.cos(midAngle)}
                              y={cy + labelR * Math.sin(midAngle) + 4}
                              textAnchor="middle"
                              fill="var(--dx-ink-primary)"
                              fontSize={10}
                              fontWeight={600}
                              fontFamily="var(--dx-mono)"
                              pointerEvents="none"
                            >
                              {Math.round(slice.fraction * 100)}%
                            </text>
                          ) : null}
                        </g>
                      );
                    })}
                    {type === "donut" ? (
                      <text
                        x={cx}
                        y={semiCircle ? cy - innerR * 0.25 : cy + 5}
                        textAnchor="middle"
                        fill="var(--dx-ink-primary)"
                        fontSize={16}
                        fontWeight={600}
                        fontFamily="var(--dx-mono)"
                      >
                        {centerLabel ?? Math.round(total * 10) / 10}
                      </text>
                    ) : null}
                  </g>
                );
              })()
            ) : isFunnel ? (
              (() => {
                const maxValFunnel = Math.max(1, ...pieSlices.map((s) => s.value));
                const stageCount = Math.max(1, pieSlices.length);
                const stageH = (height - 28) / stageCount;
                const maxW = Math.min(width * 0.72, 420);
                const cx = width / 2;
                return (
                  <g className={type === "pyramid" ? "dx-chart__pyramid" : "dx-chart__funnel"}>
                    {pieSlices.map((slice, idx) => {
                      const isPyramid = type === "pyramid";
                      const nextVal = pieSlices[idx + 1]?.value ?? slice.value * 0.72;
                      const topW = isPyramid
                        ? Math.max(0, (idx / stageCount) * maxW)
                        : Math.max(24, (slice.value / maxValFunnel) * maxW);
                      const botW = isPyramid
                        ? Math.max(24, ((idx + 1) / stageCount) * maxW)
                        : Math.max(16, (nextVal / maxValFunnel) * maxW);
                      const y0 = 14 + idx * stageH;
                      const y1 = y0 + stageH - 3;
                      const isHovered = hoveredSlice !== null && hoveredSlice.syncIdx === slice.syncIdx;
                      const pts = `${(cx - topW / 2).toFixed(1)},${y0.toFixed(1)} ${(cx + topW / 2).toFixed(1)},${y0.toFixed(1)} ${(cx + botW / 2).toFixed(1)},${y1.toFixed(1)} ${(cx - botW / 2).toFixed(1)},${y1.toFixed(1)}`;
                      return (
                        <g key={`${slice.label}-${slice.syncIdx}`}>
                          <polygon
                            points={pts}
                            fill={slice.color}
                            opacity={hoveredSlice === null || isHovered ? 0.92 : 0.48}
                            className="dx-chart__slice"
                            role={onSeriesClick ? "button" : undefined}
                            tabIndex={onSeriesClick ? 0 : undefined}
                            aria-label={onSeriesClick ? `${slice.label}: ${slice.value}` : undefined}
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
                          <text
                            x={cx}
                            y={(y0 + y1) / 2 + 4}
                            textAnchor="middle"
                            fill="var(--dx-ink-primary)"
                            fontSize={11}
                            fontWeight={600}
                            fontFamily="var(--dx-font)"
                            pointerEvents="none"
                          >
                            {slice.label} ({slice.value})
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })()
            ) : isHorizontal ? (
              <>
                {resolvedShowGrid
                  ? gridTicks.map((val, idx) => {
                      const x = xForValue(val);
                      return (
                        <g key={idx}>
                          <line
                            x1={x}
                            y1={padTop}
                            x2={x}
                            y2={padTop + plotH}
                            stroke="var(--dx-border-hairline)"
                            strokeDasharray={idx === 0 ? undefined : "3 3"}
                          />
                          <text
                            x={x}
                            y={height - 10}
                            textAnchor="middle"
                            fill="var(--dx-ink-muted)"
                            fontSize={10}
                            fontFamily="var(--dx-mono)"
                          >
                            {formatY(val)}
                          </text>
                        </g>
                      );
                    })
                  : null}
                {visibleCats.map((cat, localIdx) => {
                  const catIdx = viewStart + localIdx;
                  const groupH = plotH / Math.max(1, visibleCats.length);
                  const cy = padTop + localIdx * groupH + groupH / 2;
                  if (type === "horizontalWaterfall") {
                    const st = waterfallSteps[localIdx];
                    if (!st) return null;
                    const barH = Math.max(8, groupH * 0.62);
                    const y = padTop + localIdx * groupH + (groupH - barH) / 2;
                    const x1 = xForValue(st.start);
                    const x2 = xForValue(st.end);
                    const w = Math.max(2, Math.abs(x2 - x1));
                    const fill = st.val >= 0 ? "var(--dx-ok-dot)" : "var(--dx-err-dot)";
                    const nextStep = waterfallSteps[localIdx + 1];
                    const nextY = nextStep ? padTop + (localIdx + 1) * groupH + (groupH - barH) / 2 : null;
                    return (
                      <g key={`${cat}-${catIdx}`}>
                        <text x={padLeft - 8} y={cy + 4} textAnchor="end" fill="var(--dx-ink-muted)" fontSize={10} fontFamily="var(--dx-font)">{cat}</text>
                        {nextStep && nextY !== null ? (
                          <line x1={x2} y1={y + barH} x2={x2} y2={nextY} stroke="var(--dx-border-strong)" strokeWidth={1} strokeDasharray="3 3" className="dx-chart__waterfall-connector" />
                        ) : null}
                        <rect
                          x={Math.min(x1, x2)}
                          y={y}
                          width={w}
                          height={barH}
                          rx={2}
                          fill={fill}
                          className="dx-chart__bar"
                          opacity={hoverIdx === null || hoverIdx === catIdx ? 0.92 : 0.45}
                          onMouseEnter={() => updateHover(catIdx)}
                          onClick={() => onSeriesClick?.({ seriesIndex: st.seriesIndex, seriesName: st.seriesName, categoryIndex: catIdx, category: cat, value: st.val })}
                        />
                      </g>
                    );
                  }
                  if (type === "rangeBar" || type === "bullet") {
                    const barH = Math.max(8, groupH * (type === "bullet" ? 0.54 : 0.62));
                    const y = padTop + localIdx * groupH + (groupH - barH) / 2;
                    const primary = visibleEntries[0];
                    if (!primary) return null;
                    const val = primary.series.data[catIdx] ?? 0;
                    if (type === "rangeBar") {
                      const lo = primary.series.low?.[catIdx] ?? 0;
                      const hi = primary.series.high?.[catIdx] ?? val;
                      const x1 = xForValue(lo);
                      const x2 = xForValue(hi);
                      return (
                        <g key={`${cat}-${catIdx}`}>
                          <text x={padLeft - 8} y={cy + 4} textAnchor="end" fill="var(--dx-ink-muted)" fontSize={10} fontFamily="var(--dx-font)">{cat}</text>
                          <rect
                            x={Math.min(x1, x2)}
                            y={y}
                            width={Math.max(2, Math.abs(x2 - x1))}
                            height={barH}
                            rx={3}
                            fill={primary.color}
                            className="dx-chart__range-bar"
                            opacity={hoverIdx === null || hoverIdx === catIdx ? 0.88 : 0.45}
                            onMouseEnter={() => updateHover(catIdx)}
                          />
                        </g>
                      );
                    }
                    const targetVal = primary.series.target?.[catIdx];
                    const bgEnd = xForValue(maxVal);
                    const bgStart = xForValue(minVal);
                    const valEnd = xForValue(val);
                    return (
                      <g key={`${cat}-${catIdx}`} className="dx-chart__bullet">
                        <text x={padLeft - 8} y={cy + 4} textAnchor="end" fill="var(--dx-ink-muted)" fontSize={10} fontFamily="var(--dx-font)">{cat}</text>
                        <rect x={bgStart} y={y - 3} width={Math.max(0, bgEnd - bgStart)} height={barH + 6} rx={2} fill="var(--dx-surface-subtle)" />
                        <rect x={bgStart} y={y + 2} width={Math.max(2, valEnd - bgStart)} height={Math.max(4, barH - 4)} rx={1.5} fill={primary.color} onMouseEnter={() => updateHover(catIdx)} />
                        {typeof targetVal === "number" ? (
                          <line x1={xForValue(targetVal)} y1={y - 4} x2={xForValue(targetVal)} y2={y + barH + 4} stroke="var(--dx-ink-primary)" strokeWidth={2} />
                        ) : null}
                      </g>
                    );
                  }
                  if (type === "horizontalStackedBar" || type === "horizontalFullStackedBar") {
                    const barH = Math.max(8, groupH * 0.62);
                    const y = padTop + localIdx * groupH + (groupH - barH) / 2;
                    const rowTotal =
                      type === "horizontalFullStackedBar"
                        ? visibleEntries.reduce(
                            (sum, entry) => sum + Math.abs(entry.series.data[catIdx] ?? 0),
                            0,
                          ) || 1
                        : 1;
                    let posAccum = 0;
                    let negAccum = 0;
                    return (
                      <g key={`${cat}-${catIdx}`}>
                        <text
                          x={padLeft - 8}
                          y={cy + 4}
                          textAnchor="end"
                          fill="var(--dx-ink-muted)"
                          fontSize={10}
                          fontFamily="var(--dx-font)"
                        >
                          {cat}
                        </text>
                        {visibleEntries.map(({ series: s, originalIndex, color }) => {
                          const rawVal = s.data[catIdx] ?? 0;
                          const val =
                            type === "horizontalFullStackedBar"
                              ? (Math.abs(rawVal) / rowTotal) * 100
                              : rawVal;
                          const base = val >= 0 ? posAccum : negAccum;
                          const next = base + val;
                          if (val >= 0) posAccum = next;
                          else negAccum = next;
                          const x0 = xForValue(base);
                          const x1 = xForValue(next);
                          const w = Math.max(1, Math.abs(x1 - x0));
                          return (
                            <g key={s.name}>
                              <rect
                                x={Math.min(x0, x1)}
                                y={y}
                                width={w}
                                height={barH}
                                rx={1.5}
                                fill={color}
                                className="dx-chart__bar"
                                opacity={hoverIdx === null || hoverIdx === catIdx ? 0.92 : 0.45}
                                onMouseEnter={() => updateHover(catIdx)}
                                onClick={() =>
                                  onSeriesClick?.({
                                    seriesIndex: originalIndex,
                                    seriesName: s.name,
                                    categoryIndex: catIdx,
                                    category: cat,
                                    value: rawVal,
                                  })
                                }
                              />
                              {showDataLabels && w >= 24 ? (
                                <text
                                  x={Math.min(x0, x1) + w / 2}
                                  y={y + barH / 2 + 3}
                                  textAnchor="middle"
                                  fill="var(--dx-ink-primary)"
                                  fontSize={9}
                                  fontFamily="var(--dx-mono)"
                                  pointerEvents="none"
                                >
                                  {formatY(val)}
                                </text>
                              ) : null}
                            </g>
                          );
                        })}
                      </g>
                    );
                  }
                  const barH = Math.max(
                    4,
                    (groupH * 0.72) / Math.max(1, visibleEntries.length) - 2,
                  );
                  const groupOffset =
                    (groupH - barH * visibleEntries.length - (visibleEntries.length - 1) * 2) / 2;
                  return (
                    <g key={`${cat}-${catIdx}`}>
                      <text
                        x={padLeft - 8}
                        y={cy + 4}
                        textAnchor="end"
                        fill="var(--dx-ink-muted)"
                        fontSize={10}
                        fontFamily="var(--dx-font)"
                      >
                        {cat}
                      </text>
                      {visibleEntries.map(({ series: s, originalIndex, color }, vIdx) => {
                        const val = s.data[catIdx] ?? 0;
                        const x0 = xForValue(0);
                        const x1 = xForValue(val);
                        const w = Math.max(1, Math.abs(x1 - x0));
                        const y = padTop + localIdx * groupH + groupOffset + vIdx * (barH + 2);
                        return (
                          <g key={s.name}>
                            <rect
                              x={Math.min(x0, x1)}
                              y={y}
                              width={w}
                              height={barH}
                              rx={2}
                              fill={color}
                              className="dx-chart__bar"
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
                            {showDataLabels ? (
                              <text
                                x={Math.max(x0, x1) + 4}
                                y={y + barH / 2 + 3}
                                textAnchor="start"
                                fill="var(--dx-ink-secondary)"
                                fontSize={9}
                                fontFamily="var(--dx-mono)"
                              >
                                {formatY(val)}
                              </text>
                            ) : null}
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </>
            ) : (
              <>
                {resolvedShowGrid
                  ? gridTicks.map((val, idx) => {
                      const y = yFor(val);
                      return (
                        <g key={idx}>
                          <line
                            x1={padLeft}
                            y1={y}
                            x2={width - padRight}
                            y2={y}
                            stroke="var(--dx-border-hairline)"
                            strokeDasharray={idx === 0 ? undefined : "3 3"}
                          />
                          <text
                            x={padLeft - 8}
                            y={y + 4}
                            textAnchor="end"
                            fill="var(--dx-ink-muted)"
                            fontSize={10}
                            fontFamily="var(--dx-mono)"
                          >
                            {formatY(val)}
                          </text>
                        </g>
                      );
                    })
                  : null}

                {hasSecondaryAxis
                  ? gridTicks2.map((val, idx) => {
                      const y = yFor2(val);
                      return (
                        <text
                          key={`y2-${idx}`}
                          x={width - padRight + 8}
                          y={y + 4}
                          textAnchor="start"
                          fill="var(--dx-ink-muted)"
                          fontSize={10}
                          fontFamily="var(--dx-mono)"
                          className="dx-chart__y2-tick"
                        >
                          {formatY2(val)}
                        </text>
                      );
                    })
                  : null}

                {yAxis?.title ? (
                  <text
                    x={14}
                    y={padTop + plotH / 2}
                    textAnchor="middle"
                    fill="var(--dx-ink-secondary)"
                    fontSize={10}
                    fontWeight={600}
                    fontFamily="var(--dx-font)"
                    transform={`rotate(-90 14 ${padTop + plotH / 2})`}
                  >
                    {yAxis.title}
                  </text>
                ) : null}

                {hasSecondaryAxis && yAxis2?.title ? (
                  <text
                    x={width - 12}
                    y={padTop + plotH / 2}
                    textAnchor="middle"
                    fill="var(--dx-ink-secondary)"
                    fontSize={10}
                    fontWeight={600}
                    fontFamily="var(--dx-font)"
                    transform={`rotate(90 ${width - 12} ${padTop + plotH / 2})`}
                  >
                    {yAxis2.title}
                  </text>
                ) : null}

                {typeof yAxis?.crossing === "number" && Number.isFinite(yAxis.crossing) ? (
                  <line
                    x1={padLeft}
                    y1={yFor(yAxis.crossing)}
                    x2={width - padRight}
                    y2={yFor(yAxis.crossing)}
                    stroke="var(--dx-border-strong)"
                    strokeWidth={1.5}
                    className="dx-chart__axis-crossing"
                  />
                ) : null}

                {typeof xAxis?.crossing === "number" && Number.isFinite(xAxis.crossing) ? (() => {
                  const localCross = xAxis.crossing - viewStart;
                  const crossX = Math.max(
                    padLeft,
                    Math.min(
                      padLeft + plotW,
                      isBarLike
                        ? padLeft + ((localCross + 0.5) * plotW) / Math.max(1, visibleCats.length)
                        : xForLocal(localCross),
                    ),
                  );
                  return (
                    <line
                      x1={crossX}
                      y1={padTop}
                      x2={crossX}
                      y2={padTop + plotH}
                      stroke="var(--dx-border-strong)"
                      strokeWidth={1.5}
                      className="dx-chart__axis-crossing"
                    />
                  );
                })() : null}

                {xAxis?.title ? (
                  <text
                    x={padLeft + plotW / 2}
                    y={height - 6}
                    textAnchor="middle"
                    fill="var(--dx-ink-secondary)"
                    fontSize={10}
                    fontWeight={600}
                    fontFamily="var(--dx-font)"
                  >
                    {xAxis.title}
                  </text>
                ) : null}

                {visibleCats.map((cat, localIdx) => {
                  if (visibleCats.length > 24) {
                    const stride = Math.ceil(visibleCats.length / 10);
                    if (localIdx % stride !== 0 && localIdx !== visibleCats.length - 1) return null;
                  }
                  const x = isBarLike
                    ? padLeft + ((localIdx + 0.5) * plotW) / Math.max(1, visibleCats.length)
                    : xForLocal(localIdx);
                  const y = xAxis?.title ? height - 20 : height - 10;
                  const rot = xAxis?.labelRotation ?? 0;
                  return (
                    <text
                      key={`${cat}-${localIdx}`}
                      x={x}
                      y={y}
                      textAnchor={rot !== 0 ? "end" : "middle"}
                      transform={rot !== 0 ? `rotate(${rot} ${x} ${y})` : undefined}
                      fill="var(--dx-ink-muted)"
                      fontSize={10}
                      fontFamily="var(--dx-font)"
                    >
                      {cat}
                    </text>
                  );
                })}

                {referenceBands?.map((rb, idx) => {
                  const yFrom = yFor(rb.from);
                  const yTo = yFor(rb.to);
                  const topY = Math.max(padTop, Math.min(yFrom, yTo));
                  const botY = Math.min(padTop + plotH, Math.max(yFrom, yTo));
                  const bandH = Math.max(0, botY - topY);
                  if (bandH <= 0) return null;
                  const rbColor = rb.color ?? "var(--dx-info-dot)";
                  return (
                    <g key={`band-${idx}`} className="dx-chart__ref-band">
                      <rect
                        x={padLeft}
                        y={topY}
                        width={plotW}
                        height={bandH}
                        fill={rbColor}
                        fillOpacity={rb.opacity ?? 0.12}
                        pointerEvents="none"
                      />
                      {rb.label ? (
                        <text
                          x={padLeft + 6}
                          y={topY + 11}
                          textAnchor="start"
                          fill={rbColor}
                          fontSize={9}
                          fontWeight={600}
                          fontFamily="var(--dx-font)"
                          pointerEvents="none"
                        >
                          {rb.label}
                        </text>
                      ) : null}
                    </g>
                  );
                })}

                {referenceLines?.map((rl, idx) => {
                  const ry = yFor(rl.value);
                  if (ry < padTop - 4 || ry > padTop + plotH + 4) return null;
                  const rlColor = rl.color ?? "var(--dx-warn-dot)";
                  return (
                    <g key={`ref-${idx}`} className="dx-chart__ref-line">
                      <line
                        x1={padLeft}
                        y1={ry}
                        x2={width - padRight}
                        y2={ry}
                        stroke={rlColor}
                        strokeWidth={1.5}
                        strokeDasharray={rl.dashed === false ? undefined : "5 3"}
                      />
                      {rl.label ? (
                        <text
                          x={width - padRight - 2}
                          y={ry - 4}
                          textAnchor="end"
                          fill={rlColor}
                          fontSize={9}
                          fontWeight={600}
                          fontFamily="var(--dx-font)"
                        >
                          {rl.label}
                        </text>
                      ) : null}
                    </g>
                  );
                })}

                {crosshairX !== null ? (
                  <line
                    x1={crosshairX}
                    y1={padTop}
                    x2={crosshairX}
                    y2={padTop + plotH}
                    className="dx-chart__crosshair"
                  />
                ) : null}

                {type === "bar" || type === "column"
                  ? visibleEntries.map(({ series: s, originalIndex, color }, vIdx) => {
                      const groupW = plotW / Math.max(1, visibleCats.length);
                      const barW = Math.max(
                        4,
                        (groupW * 0.72) / Math.max(1, visibleEntries.length) - 2,
                      );
                      const groupOffset =
                        (groupW - barW * visibleEntries.length - (visibleEntries.length - 1) * 2) /
                        2;
                      return (
                        <g key={s.name}>
                          {visibleCats.map((cat, localIdx) => {
                            const catIdx = viewStart + localIdx;
                            const val = s.data[catIdx] ?? 0;
                            const x = padLeft + localIdx * groupW + groupOffset + vIdx * (barW + 2);
                            const y = yForSeries(val, s.yAxisIndex);
                            const zeroY = yForSeries(0, s.yAxisIndex);
                            const h = Math.max(1, Math.abs(zeroY - y));
                            return (
                              <g key={catIdx}>
                                <rect
                                  x={x}
                                  y={Math.min(y, zeroY)}
                                  width={barW}
                                  height={h}
                                  rx={2}
                                  fill={color}
                                  className="dx-chart__bar"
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
                                {showDataLabels ? (
                                  <text
                                    x={x + barW / 2}
                                    y={Math.min(y, zeroY) - 4}
                                    textAnchor="middle"
                                    fill="var(--dx-ink-secondary)"
                                    fontSize={9}
                                    fontFamily="var(--dx-mono)"
                                  >
                                    {formatY(val)}
                                  </text>
                                ) : null}
                              </g>
                            );
                          })}
                        </g>
                      );
                    })
                  : type === "waterfall"
                    ? waterfallSteps.map((st, localIdx) => {
                        const groupW = plotW / Math.max(1, visibleCats.length);
                        const barW = Math.max(8, groupW * 0.62);
                        const x = padLeft + localIdx * groupW + (groupW - barW) / 2;
                        const y1 = yFor(st.start);
                        const y2 = yFor(st.end);
                        const h = Math.max(2, Math.abs(y1 - y2));
                        const fill = st.val >= 0 ? "var(--dx-ok-dot)" : "var(--dx-err-dot)";
                        const nextStep = waterfallSteps[localIdx + 1];
                        const nextX = nextStep
                          ? padLeft + (localIdx + 1) * groupW + (groupW - barW) / 2
                          : null;
                        return (
                          <g key={`${st.cat}-${st.catIdx}`}>
                            {nextStep && nextX !== null ? (
                              <line
                                x1={x + barW}
                                y1={y2}
                                x2={nextX}
                                y2={y2}
                                stroke="var(--dx-border-strong)"
                                strokeWidth={1}
                                strokeDasharray="3 3"
                                className="dx-chart__waterfall-connector"
                              />
                            ) : null}
                            <rect
                              x={x}
                              y={Math.min(y1, y2)}
                              width={barW}
                              height={h}
                              rx={2}
                              fill={fill}
                              className="dx-chart__bar"
                              opacity={hoverIdx === null || hoverIdx === st.catIdx ? 0.92 : 0.45}
                              onMouseEnter={() => updateHover(st.catIdx)}
                              onClick={() =>
                                onSeriesClick?.({
                                  seriesIndex: st.seriesIndex,
                                  seriesName: st.seriesName,
                                  categoryIndex: st.catIdx,
                                  category: st.cat,
                                  value: st.val,
                                })
                              }
                            />
                            {showDataLabels ? (
                              <text
                                x={x + barW / 2}
                                y={Math.min(y1, y2) - 4}
                                textAnchor="middle"
                                fill="var(--dx-ink-secondary)"
                                fontSize={9}
                                fontFamily="var(--dx-mono)"
                              >
                                {st.val > 0 ? `+${st.val}` : st.val}
                              </text>
                            ) : null}
                          </g>
                        );
                      })
                    : type === "stackedBar" || type === "fullStackedBar"
                      ? visibleCats.map((cat, localIdx) => {
                          const catIdx = viewStart + localIdx;
                          const groupW = plotW / Math.max(1, visibleCats.length);
                          const barW = Math.max(8, groupW * 0.62);
                          const x = padLeft + localIdx * groupW + (groupW - barW) / 2;
                          const colTotal =
                            type === "fullStackedBar"
                              ? visibleEntries.reduce(
                                  (sum, entry) => sum + Math.abs(entry.series.data[catIdx] ?? 0),
                                  0,
                                ) || 1
                              : 1;
                          let posAccum = 0;
                          let negAccum = 0;
                          return (
                            <g key={`${cat}-${catIdx}`}>
                              {visibleEntries.map(({ series: s, originalIndex, color }) => {
                                const rawVal = s.data[catIdx] ?? 0;
                                const val =
                                  type === "fullStackedBar"
                                    ? (Math.abs(rawVal) / colTotal) * 100
                                    : rawVal;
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
                                    className="dx-chart__bar"
                                    opacity={hoverIdx === null || hoverIdx === catIdx ? 0.92 : 0.45}
                                    onMouseEnter={() => updateHover(catIdx)}
                                    onClick={() =>
                                      onSeriesClick?.({
                                        seriesIndex: originalIndex,
                                        seriesName: s.name,
                                        categoryIndex: catIdx,
                                        category: cat,
                                        value: rawVal,
                                      })
                                    }
                                  />
                                );
                              })}
                            </g>
                          );
                        })
                      : type === "histogram"
                      ? (() => {
                          const primary = visibleEntries[0];
                          if (!primary || visibleCats.length === 0) return null;
                          const binW = plotW / Math.max(1, visibleCats.length);
                          const zeroY = yFor(0);
                          return (
                            <g className="dx-chart__histogram">
                              {visibleCats.map((cat, localIdx) => {
                                const catIdx = viewStart + localIdx;
                                const val = primary.series.data[catIdx] ?? 0;
                                const x = padLeft + localIdx * binW;
                                const y = yFor(val);
                                const h = Math.max(1, Math.abs(zeroY - y));
                                return (
                                  <rect
                                    key={`${cat}-${catIdx}`}
                                    x={x}
                                    y={Math.min(y, zeroY)}
                                    width={binW}
                                    height={h}
                                    fill={primary.color}
                                    stroke="var(--dx-surface-card)"
                                    strokeWidth={1}
                                    opacity={hoverIdx === null || hoverIdx === catIdx ? 0.9 : 0.45}
                                    className="dx-chart__histogram-bin"
                                    onMouseEnter={() => updateHover(catIdx)}
                                    onClick={() =>
                                      onSeriesClick?.({
                                        seriesIndex: primary.originalIndex,
                                        seriesName: primary.series.name,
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
                        })()
                      : type === "pareto"
                        ? (() => {
                            const primary = visibleEntries[0];
                            if (!primary || visibleCats.length === 0) return null;
                            const sortedItems = visibleCats
                              .map((cat, localIdx) => {
                                const catIdx = viewStart + localIdx;
                                return { cat, catIdx, val: Math.max(0, primary.series.data[catIdx] ?? 0) };
                              })
                              .sort((a, b) => b.val - a.val);
                            const total = sortedItems.reduce((sum, item) => sum + item.val, 0) || 1;
                            const groupW = plotW / Math.max(1, sortedItems.length);
                            const barW = Math.max(6, groupW * 0.68);
                            const zeroY = yFor(0);
                            let running = 0;
                            const cumPts = sortedItems.map((item, idx) => {
                              running += item.val;
                              const pct = (running / total) * 100;
                              return {
                                x: padLeft + idx * groupW + groupW / 2,
                                y: yFor2(pct),
                                pct,
                                catIdx: item.catIdx,
                              };
                            });
                            return (
                              <g className="dx-chart__pareto">
                                {sortedItems.map((item, idx) => {
                                  const x = padLeft + idx * groupW + (groupW - barW) / 2;
                                  const y = yFor(item.val);
                                  const h = Math.max(1, Math.abs(zeroY - y));
                                  return (
                                    <rect
                                      key={`${item.cat}-${item.catIdx}`}
                                      x={x}
                                      y={Math.min(y, zeroY)}
                                      width={barW}
                                      height={h}
                                      rx={2}
                                      fill={primary.color}
                                      opacity={hoverIdx === null || hoverIdx === item.catIdx ? 0.9 : 0.45}
                                      className="dx-chart__pareto-bar"
                                      onMouseEnter={() => updateHover(item.catIdx)}
                                      onClick={() =>
                                        onSeriesClick?.({
                                          seriesIndex: primary.originalIndex,
                                          seriesName: primary.series.name,
                                          categoryIndex: item.catIdx,
                                          category: item.cat,
                                          value: item.val,
                                        })
                                      }
                                    />
                                  );
                                })}
                                <path
                                  d={buildLinePath(cumPts, "linear")}
                                  fill="none"
                                  stroke="var(--dx-series-2)"
                                  strokeWidth={2}
                                  className="dx-chart__pareto-line"
                                />
                                {cumPts.map((pt, idx) => (
                                  <circle
                                    key={`pareto-pt-${idx}`}
                                    cx={pt.x}
                                    cy={pt.y}
                                    r={hoverIdx === pt.catIdx ? 4.5 : 3}
                                    fill="var(--dx-series-2)"
                                    onMouseEnter={() => updateHover(pt.catIdx)}
                                  />
                                ))}
                              </g>
                            );
                          })()
                        : type === "rangeColumn" || type === "highLow" || type === "candlestick" || type === "ohlc" || type === "boxPlot"
                        ? (() => {
                            const primary = visibleEntries[0];
                            if (!primary) return null;
                            const s = primary.series;
                            const groupW = plotW / Math.max(1, visibleCats.length);
                            const bodyW = Math.max(6, Math.min(28, groupW * 0.56));
                            return visibleCats.map((cat, localIdx) => {
                              const catIdx = viewStart + localIdx;
                              const cx = padLeft + localIdx * groupW + groupW / 2;
                              const val = s.data[catIdx] ?? 0;
                              const lo = s.low?.[catIdx] ?? Math.min(val, val * 0.85);
                              const hi = s.high?.[catIdx] ?? Math.max(val, val * 1.15);
                              if (type === "rangeColumn") {
                                const y1 = yFor(lo);
                                const y2 = yFor(hi);
                                return (
                                  <rect
                                    key={`${cat}-${catIdx}`}
                                    x={cx - bodyW / 2}
                                    y={Math.min(y1, y2)}
                                    width={bodyW}
                                    height={Math.max(2, Math.abs(y1 - y2))}
                                    rx={2}
                                    fill={primary.color}
                                    className="dx-chart__range-column"
                                    opacity={hoverIdx === null || hoverIdx === catIdx ? 0.9 : 0.45}
                                    onMouseEnter={() => updateHover(catIdx)}
                                  />
                                );
                              }
                              if (type === "highLow") {
                                const yHi = yFor(Math.max(hi, lo));
                                const yLo = yFor(Math.min(hi, lo));
                                return (
                                  <g
                                    key={`${cat}-${catIdx}`}
                                    className="dx-chart__high-low"
                                    opacity={hoverIdx === null || hoverIdx === catIdx ? 0.95 : 0.45}
                                    onMouseEnter={() => updateHover(catIdx)}
                                  >
                                    <line x1={cx} y1={yHi} x2={cx} y2={yLo} stroke={primary.color} strokeWidth={2} />
                                    <line x1={cx - bodyW * 0.35} y1={yHi} x2={cx + bodyW * 0.35} y2={yHi} stroke={primary.color} strokeWidth={2} />
                                    <line x1={cx - bodyW * 0.35} y1={yLo} x2={cx + bodyW * 0.35} y2={yLo} stroke={primary.color} strokeWidth={2} />
                                    <circle cx={cx} cy={yHi} r={2.5} fill={primary.color} />
                                    <circle cx={cx} cy={yLo} r={2.5} fill={primary.color} />
                                  </g>
                                );
                              }
                              if (type === "candlestick" || type === "ohlc") {
                                const op = s.open?.[catIdx] ?? val;
                                const cl = s.close?.[catIdx] ?? val;
                                const bullish = cl >= op;
                                const color = bullish ? "var(--dx-ok-dot)" : "var(--dx-err-dot)";
                                const yHi = yFor(Math.max(hi, op, cl));
                                const yLo = yFor(Math.min(lo, op, cl));
                                const yOp = yFor(op);
                                const yCl = yFor(cl);
                                return (
                                  <g
                                    key={`${cat}-${catIdx}`}
                                    className={type === "candlestick" ? "dx-chart__candlestick" : "dx-chart__ohlc"}
                                    onMouseEnter={() => updateHover(catIdx)}
                                  >
                                    <line x1={cx} y1={yHi} x2={cx} y2={yLo} stroke={color} strokeWidth={1.5} />
                                    {type === "candlestick" ? (
                                      <rect
                                        x={cx - bodyW / 2}
                                        y={Math.min(yOp, yCl)}
                                        width={bodyW}
                                        height={Math.max(2, Math.abs(yOp - yCl))}
                                        fill={color}
                                        rx={1}
                                      />
                                    ) : (
                                      <>
                                        <line x1={cx - bodyW / 2} y1={yOp} x2={cx} y2={yOp} stroke={color} strokeWidth={2} />
                                        <line x1={cx} y1={yCl} x2={cx + bodyW / 2} y2={yCl} stroke={color} strokeWidth={2} />
                                      </>
                                    )}
                                  </g>
                                );
                              }
                              // boxPlot
                              const q1 = s.q1?.[catIdx] ?? lo + (hi - lo) * 0.25;
                              const med = s.median?.[catIdx] ?? val;
                              const q3 = s.q3?.[catIdx] ?? lo + (hi - lo) * 0.75;
                              return (
                                <g key={`${cat}-${catIdx}`} className="dx-chart__boxplot" onMouseEnter={() => updateHover(catIdx)}>
                                  <line x1={cx} y1={yFor(hi)} x2={cx} y2={yFor(lo)} stroke={primary.color} strokeWidth={1.5} />
                                  <line x1={cx - bodyW * 0.3} y1={yFor(hi)} x2={cx + bodyW * 0.3} y2={yFor(hi)} stroke={primary.color} strokeWidth={1.5} />
                                  <line x1={cx - bodyW * 0.3} y1={yFor(lo)} x2={cx + bodyW * 0.3} y2={yFor(lo)} stroke={primary.color} strokeWidth={1.5} />
                                  <rect
                                    x={cx - bodyW / 2}
                                    y={Math.min(yFor(q1), yFor(q3))}
                                    width={bodyW}
                                    height={Math.max(3, Math.abs(yFor(q1) - yFor(q3)))}
                                    fill={primary.color}
                                    fillOpacity={0.28}
                                    stroke={primary.color}
                                    strokeWidth={1.5}
                                    rx={1.5}
                                  />
                                  <line x1={cx - bodyW / 2} y1={yFor(med)} x2={cx + bodyW / 2} y2={yFor(med)} stroke={primary.color} strokeWidth={2} />
                                </g>
                              );
                            });
                          })()
                        : type === "rangeArea" || type === "rangeStepArea"
                          ? (() => {
                              const primary = visibleEntries[0];
                              if (!primary || visibleCats.length === 0) return null;
                              const s = primary.series;
                              const effCurve: ChartCurve = type === "rangeStepArea" ? "step" : curve;
                              const hiPts = visibleCats.map((_, localIdx) => {
                                const catIdx = viewStart + localIdx;
                                const v = s.high?.[catIdx] ?? s.data[catIdx] ?? 0;
                                return { x: xForLocal(localIdx), y: yFor(v) };
                              });
                              const loPts = visibleCats.map((_, localIdx) => {
                                const catIdx = viewStart + localIdx;
                                const v = s.low?.[catIdx] ?? 0;
                                return { x: xForLocal(localIdx), y: yFor(v) };
                              });
                              const topD = buildLinePath(hiPts, effCurve);
                              const revLo = [...loPts].reverse().map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
                              return (
                                <g className={type === "rangeStepArea" ? "dx-chart__range-step-area" : "dx-chart__range-area"}>
                                  <path d={`${topD} ${revLo} Z`} fill={primary.color} fillOpacity={0.22} />
                                  <path d={topD} fill="none" stroke={primary.color} strokeWidth={1.75} />
                                  <path d={buildLinePath(loPts, effCurve)} fill="none" stroke={primary.color} strokeWidth={1.75} strokeDasharray="4 3" />
                                </g>
                              );
                            })()
                          : type === "stackedArea" || type === "fullStackedArea" || type === "stackedLine" || type === "fullStackedLine"
                        ? (() => {
                            const posTotals = Array.from({ length: visibleCats.length }, () => 0);
                            const negTotals = Array.from({ length: visibleCats.length }, () => 0);
                            const colTotals =
                              type === "fullStackedArea"
                                ? visibleCats.map((_, localIdx) => {
                                    const catIdx = viewStart + localIdx;
                                    return (
                                      visibleEntries.reduce(
                                        (sum, entry) => sum + Math.abs(entry.series.data[catIdx] ?? 0),
                                        0,
                                      ) || 1
                                    );
                                  })
                                : [];
                            return visibleEntries.map(({ series: s, originalIndex, color }) => {
                              const basePts: Point[] = [];
                              const topPts: Point[] = [];
                              visibleCats.forEach((_, localIdx) => {
                                const catIdx = viewStart + localIdx;
                                const rawVal = s.data[catIdx] ?? 0;
                                const val =
                                  type === "fullStackedArea"
                                    ? (Math.abs(rawVal) / colTotals[localIdx]) * 100
                                    : rawVal;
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
                              const isAreaFill = type === "stackedArea" || type === "fullStackedArea";
                              return (
                                <g key={s.name}>
                                  {isAreaFill ? <path d={bandD} fill={color} fillOpacity={0.22} /> : null}
                                  <path
                                    d={topD}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="dx-chart__line"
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
                              const sz = s.sizes?.[catIdx] ?? v;
                              return { x: xForLocal(localIdx), y: yForSeries(v, s.yAxisIndex), v, sz, cat, catIdx };
                            });
                            if (pts.length === 0) return null;
                            const isSampled =
                              sampling === "minmax" &&
                              type !== "scatter" &&
                              type !== "bubble" &&
                              pts.length > Math.max(80, Math.floor(plotW));
                            const drawPts = isSampled
                              ? downsampleMinMax(pts, Math.max(40, Math.floor(plotW / 2)))
                              : pts;
                            const d = buildLinePath(drawPts, isSampled ? "linear" : curve);
                            const baseY = yForSeries(0, s.yAxisIndex);
                            const areaD = `${d} L${drawPts[drawPts.length - 1].x.toFixed(1)},${baseY.toFixed(1)} L${drawPts[0].x.toFixed(1)},${baseY.toFixed(1)} Z`;
                            const renderMarkers = !isSampled && pts.length <= 250;
                            return (
                              <g key={s.name} data-raw-points={pts.length} data-drawn-points={drawPts.length}>
                                {type === "area" ? (
                                  <path d={areaD} fill={color} fillOpacity={0.14} />
                                ) : null}
                                {type !== "scatter" && type !== "bubble" ? (
                                  <path
                                    d={d}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth={isSampled ? 1.5 : 2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="dx-chart__line"
                                  />
                                ) : null}
                                {(renderMarkers ? pts : []).map((p) => {
                                  const radius =
                                    type === "bubble"
                                      ? Math.max(4, Math.min(22, (Math.abs(p.sz) / maxBubbleSize) * 18))
                                      : type === "scatter"
                                        ? hoverIdx === p.catIdx
                                          ? 6
                                          : 4
                                        : hoverIdx === p.catIdx
                                          ? 4.5
                                          : 2.5;
                                  return (
                                    <g key={p.catIdx}>
                                      <circle
                                        cx={p.x}
                                        cy={p.y}
                                        r={radius}
                                        fill={color}
                                        fillOpacity={type === "bubble" ? 0.52 : 1}
                                        stroke={type === "bubble" ? color : undefined}
                                        strokeWidth={type === "bubble" ? 1.5 : undefined}
                                        className="dx-chart__point"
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
                                      {showDataLabels ? (
                                        <text
                                          x={p.x}
                                          y={p.y - radius - 4}
                                          textAnchor="middle"
                                          fill="var(--dx-ink-secondary)"
                                          fontSize={9}
                                          fontFamily="var(--dx-mono)"
                                        >
                                          {formatY(p.v)}
                                        </text>
                                      ) : null}
                                    </g>
                                  );
                                })}
                              </g>
                            );
                          })}

                {analytics ? (
                  <g className="dx-chart__analytics" pointerEvents="none">
                    {showMeanLine ? (
                      <g className="dx-chart__mean-line">
                        <line
                          x1={padLeft}
                          y1={yFor(analytics.mean)}
                          x2={width - padRight}
                          y2={yFor(analytics.mean)}
                          stroke="var(--dx-info-dot)"
                          strokeWidth={1.5}
                          strokeDasharray="6 3"
                        />
                        <text
                          x={padLeft + 4}
                          y={yFor(analytics.mean) - 4}
                          textAnchor="start"
                          fill="var(--dx-info-dot)"
                          fontSize={9}
                          fontWeight={600}
                          fontFamily="var(--dx-font)"
                        >
                          Mean: {formatY(analytics.mean)}
                        </text>
                      </g>
                    ) : null}
                    {showMedianLine ? (
                      <g className="dx-chart__median-line">
                        <line
                          x1={padLeft}
                          y1={yFor(analytics.median)}
                          x2={width - padRight}
                          y2={yFor(analytics.median)}
                          stroke="var(--dx-ok-dot)"
                          strokeWidth={1.5}
                          strokeDasharray="2 3"
                        />
                        <text
                          x={width - padRight - 4}
                          y={yFor(analytics.median) - 4}
                          textAnchor="end"
                          fill="var(--dx-ok-dot)"
                          fontSize={9}
                          fontWeight={600}
                          fontFamily="var(--dx-font)"
                        >
                          Median: {formatY(analytics.median)}
                        </text>
                      </g>
                    ) : null}
                    {showModeLine ? (
                      <g className="dx-chart__mode-line">
                        <line
                          x1={padLeft}
                          y1={yFor(analytics.mode)}
                          x2={width - padRight}
                          y2={yFor(analytics.mode)}
                          stroke="var(--dx-series-5)"
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                        />
                        <text
                          x={padLeft + 4}
                          y={yFor(analytics.mode) + 11}
                          textAnchor="start"
                          fill="var(--dx-series-5)"
                          fontSize={9}
                          fontWeight={600}
                          fontFamily="var(--dx-font)"
                        >
                          Mode: {formatY(analytics.mode)}
                        </text>
                      </g>
                    ) : null}
                    {showTrendLine && analytics.trend ? (
                      <line
                        x1={
                          isBarLike
                            ? padLeft + (0.5 * plotW) / Math.max(1, visibleCats.length)
                            : xForLocal(analytics.trend.x0)
                        }
                        y1={yFor(analytics.trend.y0)}
                        x2={
                          isBarLike
                            ? padLeft +
                              ((analytics.trend.x1 + 0.5) * plotW) / Math.max(1, visibleCats.length)
                            : xForLocal(analytics.trend.x1)
                        }
                        y2={yFor(analytics.trend.y1)}
                        stroke="var(--dx-err-dot)"
                        strokeWidth={1.75}
                        strokeDasharray="6 4"
                        className="dx-chart__trend-line"
                      />
                    ) : null}
                    {movingAverageWindow && movingAverageWindow >= 2 && analytics.movingAvg.length >= 2 ? (
                      <path
                        d={buildLinePath(
                          analytics.movingAvg.map((pt) => ({
                            x: isBarLike
                              ? padLeft + ((pt.localIdx + 0.5) * plotW) / Math.max(1, visibleCats.length)
                              : xForLocal(pt.localIdx),
                            y: yFor(pt.value),
                          })),
                          "smooth",
                        )}
                        fill="none"
                        stroke="var(--dx-warn-dot)"
                        strokeWidth={1.75}
                        className="dx-chart__moving-avg"
                      />
                    ) : null}
                  </g>
                ) : null}

                {annotations && annotations.length > 0 ? (
                  <g className="dx-chart__annotations" pointerEvents="none">
                    {annotations.map((ann, idx) => {
                      if (ann.categoryIndex < viewStart || ann.categoryIndex > viewEnd) return null;
                      const localIdx = ann.categoryIndex - viewStart;
                      const ax = isBarLike
                        ? padLeft + ((localIdx + 0.5) * plotW) / Math.max(1, visibleCats.length)
                        : xForLocal(localIdx);
                      const ay = yFor(ann.value);
                      const color = ann.color ?? "var(--dx-series-1)";
                      const labelW = Math.max(28, ann.label.length * 6 + 12);
                      const labelX = Math.max(padLeft + 2, Math.min(width - padRight - labelW - 2, ax - labelW / 2));
                      const labelY = ay - 28 < padTop ? ay + 12 : ay - 28;
                      const lineEndY = labelY > ay ? labelY : labelY + 16;
                      return (
                        <g key={`ann-${idx}`} className="dx-chart__annotation">
                          <line x1={ax} y1={ay} x2={ax} y2={lineEndY} stroke={color} strokeWidth={1.25} strokeDasharray="3 2" />
                          <circle cx={ax} cy={ay} r={4} fill={color} stroke="var(--dx-surface-card)" strokeWidth={1.5} />
                          <rect x={labelX} y={labelY} width={labelW} height={16} rx={3} fill="var(--dx-surface-card)" stroke={color} strokeWidth={1} />
                          <text x={labelX + labelW / 2} y={labelY + 11} textAnchor="middle" fill={color} fontSize={9} fontWeight={600} fontFamily="var(--dx-font)">
                            {ann.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                ) : null}
              </>
            )}
          </svg>

          {tooltipNode}
        </div>

        {legendPosition === "bottom" || legendPosition === "right" ? legendNode : null}
      </div>

      <table className={showDataTable ? "dx-chart__table" : "dx-sr-only"}>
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
