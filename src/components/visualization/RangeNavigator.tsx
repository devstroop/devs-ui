import { useMemo, useRef, type HTMLAttributes, type PointerEvent } from "react";

export interface RangeNavigatorSeries {
  name: string;
  color?: string;
  values: number[];
}

export interface RangeNavigatorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  values: number[];
  /** Optional multi-series preview lines overlaid inside the navigator. */
  series?: RangeNavigatorSeries[];
  categories?: string[];
  range: [number, number];
  height?: number;
  compact?: boolean;
  showSliders?: boolean;
  formatLabel?: (category: string | number, index: number) => string;
  onRangeChange: (nextRange: [number, number]) => void;
}

const PALETTE = [
  "var(--dx-series-1)",
  "var(--dx-series-2)",
  "var(--dx-series-3)",
  "var(--dx-series-4)",
];

type DragMode = "brush" | "pan" | "resize-start" | "resize-end";

export function RangeNavigator({
  values,
  series,
  categories,
  range,
  height = 68,
  compact = false,
  showSliders = true,
  formatLabel,
  onRangeChange,
  className = "",
  style,
  ...rest
}: RangeNavigatorProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    mode: DragMode;
    anchorIdx: number;
    initialRange: [number, number];
  } | null>(null);

  const effectiveHeight = compact ? Math.min(height, 40) : height;
  const previewSeries = useMemo<RangeNavigatorSeries[]>(() => {
    if (series && series.length > 0) return series;
    if (values.length === 0) return [];
    return [{ name: "value", color: "var(--dx-brand)", values }];
  }, [series, values]);

  const dataLength = values.length > 0 ? values.length : (previewSeries[0]?.values.length ?? 0);
  const maxIndex = Math.max(0, dataLength - 1);
  const start = Math.max(0, Math.min(range[0], maxIndex));
  const end = Math.max(start, Math.min(range[1], maxIndex));

  const { paths, areaPath } = useMemo(() => {
    if (previewSeries.length === 0 || dataLength === 0) {
      return { paths: [], areaPath: "" };
    }
    const w = 400;
    const h = effectiveHeight;
    const pad = 4;
    const allVals = previewSeries.flatMap((s) => s.values);
    const min = Math.min(...allVals);
    const max = Math.max(...allVals);
    const span = max - min || 1;

    const computed = previewSeries.map((s, sIdx) => {
      const pts = s.values.map((v, i) => {
        const x = s.values.length <= 1 ? w / 2 : (i / (s.values.length - 1)) * w;
        const y = pad + (h - pad * 2) - ((v - min) / span) * (h - pad * 2);
        return { x, y };
      });
      const d = pts
        .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
        .join(" ");
      return {
        name: s.name,
        color: s.color ?? PALETTE[sIdx % PALETTE.length],
        d,
      };
    });
    const first = computed[0]?.d ?? "";
    return {
      paths: computed,
      areaPath: first ? `${first} L${w},${h} L0,${h} Z` : "",
    };
  }, [previewSeries, dataLength, effectiveHeight]);

  const indexFromClientX = (clientX: number): number => {
    const el = chartRef.current;
    if (!el || maxIndex === 0) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * maxIndex);
  };

  const beginDrag = (mode: DragMode, e: PointerEvent<HTMLElement>) => {
    if (dataLength === 0) return;
    e.stopPropagation();
    try {
      chartRef.current?.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    dragStateRef.current = {
      mode,
      anchorIdx: indexFromClientX(e.clientX),
      initialRange: [start, end],
    };
    if (mode === "brush") {
      const idx = indexFromClientX(e.clientX);
      onRangeChange([idx, idx]);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || dataLength === 0) return;
    const cur = indexFromClientX(e.clientX);
    if (drag.mode === "brush") {
      const lo = Math.min(drag.anchorIdx, cur);
      const hi = Math.max(drag.anchorIdx, cur);
      onRangeChange([lo, hi]);
    } else if (drag.mode === "resize-start") {
      onRangeChange([Math.min(cur, drag.initialRange[1]), drag.initialRange[1]]);
    } else if (drag.mode === "resize-end") {
      onRangeChange([drag.initialRange[0], Math.max(cur, drag.initialRange[0])]);
    } else if (drag.mode === "pan") {
      const delta = cur - drag.anchorIdx;
      const winLen = drag.initialRange[1] - drag.initialRange[0];
      const nextStart = Math.max(0, Math.min(maxIndex - winLen, drag.initialRange[0] + delta));
      onRangeChange([nextStart, nextStart + winLen]);
    }
  };

  const endDrag = (e?: PointerEvent<HTMLDivElement>) => {
    if (e) {
      try {
        chartRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    dragStateRef.current = null;
  };

  const startPct = maxIndex > 0 ? (start / maxIndex) * 100 : 0;
  const endPct = maxIndex > 0 ? (end / maxIndex) * 100 : 100;
  const labelFor = (idx: number) => {
    const raw = categories?.[idx] ?? idx;
    return formatLabel ? formatLabel(raw, idx) : String(raw);
  };

  return (
    <div
      className={`dx-range-nav ${compact ? "dx-range-nav--compact" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div
        ref={chartRef}
        className="dx-range-nav__chart"
        style={{ height: effectiveHeight }}
        onPointerDown={(e) => beginDrag("brush", e)}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <svg
          viewBox={`0 0 400 ${effectiveHeight}`}
          preserveAspectRatio="none"
          className="dx-range-nav__svg"
        >
          {areaPath ? <path d={areaPath} className="dx-range-nav__area" /> : null}
          {paths.map((p, idx) => (
            <path
              key={`${p.name}-${idx}`}
              d={p.d}
              className="dx-range-nav__line"
              style={{ stroke: idx === 0 && !series ? undefined : p.color }}
            />
          ))}
        </svg>
        <div
          className="dx-range-nav__window"
          style={{
            insetInlineStart: `${startPct}%`,
            width: `${Math.max(1, endPct - startPct)}%`,
          }}
          onPointerDown={(e) => beginDrag("pan", e)}
        >
          <span
            className="dx-range-nav__handle dx-range-nav__handle--start"
            onPointerDown={(e) => beginDrag("resize-start", e)}
          />
          <span
            className="dx-range-nav__handle dx-range-nav__handle--end"
            onPointerDown={(e) => beginDrag("resize-end", e)}
          />
        </div>
      </div>

      {showSliders ? (
        <div className="dx-range-nav__sliders">
          <input
            type="range"
            min={0}
            max={maxIndex}
            value={start}
            disabled={dataLength === 0}
            aria-label="Range start"
            onChange={(e) => {
              if (dataLength === 0) return;
              const nextStart = Math.min(Number(e.target.value), end);
              onRangeChange([nextStart, end]);
            }}
            className="dx-slider dx-range-nav__input"
          />
          <input
            type="range"
            min={0}
            max={maxIndex}
            value={end}
            disabled={dataLength === 0}
            aria-label="Range end"
            onChange={(e) => {
              if (dataLength === 0) return;
              const nextEnd = Math.max(Number(e.target.value), start);
              onRangeChange([start, nextEnd]);
            }}
            className="dx-slider dx-range-nav__input"
          />
        </div>
      ) : null}

      {categories && categories.length > 0 ? (
        <div className="dx-range-nav__labels">
          <span>{labelFor(start)}</span>
          <span>{labelFor(end)}</span>
        </div>
      ) : null}
    </div>
  );
}
