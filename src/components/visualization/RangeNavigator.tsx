import { useMemo, type HTMLAttributes } from "react";

export interface RangeNavigatorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  values: number[];
  categories?: string[];
  range: [number, number];
  height?: number;
  onRangeChange: (nextRange: [number, number]) => void;
}

export function RangeNavigator({
  values,
  categories,
  range,
  height = 68,
  onRangeChange,
  className = "",
  style,
  ...rest
}: RangeNavigatorProps) {
  const maxIndex = Math.max(0, values.length - 1);
  const start = Math.max(0, Math.min(range[0], maxIndex));
  const end = Math.max(start, Math.min(range[1], maxIndex));

  const { linePath, areaPath } = useMemo(() => {
    if (values.length === 0) return { linePath: "", areaPath: "" };
    const w = 400;
    const h = height;
    const pad = 6;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => {
      const x = values.length <= 1 ? w / 2 : (i / (values.length - 1)) * w;
      const y = pad + (h - pad * 2) - ((v - min) / span) * (h - pad * 2);
      return { x, y };
    });
    const d = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    return {
      linePath: d,
      areaPath: `${d} L${w},${h} L0,${h} Z`,
    };
  }, [values, height]);

  const startPct = maxIndex > 0 ? (start / maxIndex) * 100 : 0;
  const endPct = maxIndex > 0 ? (end / maxIndex) * 100 : 100;

  return (
    <div className={`ui-range-nav ${className}`.trim()} style={style} {...rest}>
      <div className="ui-range-nav__chart" style={{ height }}>
        <svg viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" className="ui-range-nav__svg">
          {areaPath ? <path d={areaPath} className="ui-range-nav__area" /> : null}
          {linePath ? <path d={linePath} className="ui-range-nav__line" /> : null}
        </svg>
        <div
          className="ui-range-nav__window"
          style={{
            insetInlineStart: `${startPct}%`,
            width: `${Math.max(1, endPct - startPct)}%`,
          }}
        />
      </div>
      <div className="ui-range-nav__sliders">
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={start}
          disabled={values.length === 0}
          aria-label="Range start"
          onChange={(e) => {
            if (values.length === 0) return;
            const nextStart = Math.min(Number(e.target.value), end);
            onRangeChange([nextStart, end]);
          }}
          className="ui-slider ui-range-nav__input"
        />
        <input
          type="range"
          min={0}
          max={maxIndex}
          value={end}
          disabled={values.length === 0}
          aria-label="Range end"
          onChange={(e) => {
            if (values.length === 0) return;
            const nextEnd = Math.max(Number(e.target.value), start);
            onRangeChange([start, nextEnd]);
          }}
          className="ui-slider ui-range-nav__input"
        />
      </div>
      {categories && categories.length > 0 ? (
        <div className="ui-range-nav__labels">
          <span>{categories[start] ?? start}</span>
          <span>{categories[end] ?? end}</span>
        </div>
      ) : null}
    </div>
  );
}
