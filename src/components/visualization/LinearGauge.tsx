import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from "react";

export interface LinearGaugeRange {
  from: number;
  to: number;
  color: string;
}

export interface LinearGaugePointer {
  value: number;
  color?: string;
}

export interface LinearGaugeProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: number;
  min?: number;
  max?: number;
  orientation?: "horizontal" | "vertical";
  thickness?: number;
  length?: number;
  color?: string;
  ranges?: LinearGaugeRange[];
  pointers?: LinearGaugePointer[];
  showTicks?: boolean;
  tickStep?: number;
  formatValue?: (value: number) => string;
  label?: ReactNode;
  unit?: string;
  draggable?: boolean;
  onValueChange?: (nextValue: number) => void;
}

export function LinearGauge({
  value,
  min = 0,
  max = 100,
  orientation = "horizontal",
  thickness = 12,
  length = 260,
  color = "var(--ui-brand)",
  ranges,
  pointers,
  showTicks = false,
  tickStep,
  formatValue,
  label,
  unit = "",
  draggable = false,
  onValueChange,
  className = "",
  style,
  ...rest
}: LinearGaugeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const clamped = Math.min(Math.max(value, min), max);
  const span = max > min ? max - min : 1;
  const pctFor = (v: number) =>
    Math.max(0, Math.min(100, ((Math.min(Math.max(v, min), max) - min) / span) * 100));

  const isHorizontal = orientation === "horizontal";
  const allPointers: LinearGaugePointer[] =
    pointers && pointers.length > 0 ? pointers : [{ value: clamped, color }];

  const formatted = formatValue
    ? formatValue(clamped)
    : `${Math.round(clamped * 10) / 10}${unit}`;

  const ticks: number[] = [];
  if (showTicks) {
    const rawStep = tickStep && tickStep > 0 ? tickStep : span / 4;
    const maxTicks = 100;
    const step = span / rawStep > maxTicks ? span / maxTicks : rawStep;
    for (let v = min; v <= max + step * 0.001 && ticks.length <= maxTicks; v += step) {
      ticks.push(Number(v.toFixed(4)));
    }
  }

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = trackRef.current;
    if (!el || !onValueChange) return;
    const rect = el.getBoundingClientRect();
    let ratio = 0;
    if (isHorizontal) {
      if (rect.width <= 0) return;
      const isRtl =
        typeof window !== "undefined" && window.getComputedStyle(el).direction === "rtl";
      const raw = (clientX - rect.left) / rect.width;
      ratio = isRtl ? 1 - raw : raw;
    } else {
      if (rect.height <= 0) return;
      ratio = 1 - (clientY - rect.top) / rect.height;
    }
    const next = min + Math.max(0, Math.min(1, ratio)) * span;
    onValueChange(Math.round(next * 10) / 10);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable || !onValueChange) return;
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const trackStyle = isHorizontal
    ? { width: length, height: thickness }
    : { width: thickness, height: length };

  return (
    <div
      className={`ui-linear-gauge ui-linear-gauge--${orientation} ${draggable ? "ui-linear-gauge--draggable" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {label || unit || formatValue ? (
        <div className="ui-linear-gauge__header">
          {label ? <span className="ui-linear-gauge__label">{label}</span> : <span />}
          <span className="ui-linear-gauge__value">{formatted}</span>
        </div>
      ) : null}

      <div
        ref={trackRef}
        className="ui-linear-gauge__track"
        style={trackStyle}
        role={draggable ? "slider" : "meter"}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={formatted}
        aria-orientation={orientation}
        tabIndex={draggable ? 0 : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={
          draggable && onValueChange
            ? (e) => {
                const step = tickStep && tickStep > 0 ? tickStep / 2 : span / 20;
                const isRtl =
                  isHorizontal &&
                  typeof window !== "undefined" &&
                  window.getComputedStyle(e.currentTarget).direction === "rtl";
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  onValueChange(Math.min(max, Number((clamped + step).toFixed(2))));
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  onValueChange(Math.max(min, Number((clamped - step).toFixed(2))));
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  const next = isRtl ? clamped - step : clamped + step;
                  onValueChange(Math.max(min, Math.min(max, Number(next.toFixed(2)))));
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  const next = isRtl ? clamped + step : clamped - step;
                  onValueChange(Math.max(min, Math.min(max, Number(next.toFixed(2)))));
                }
              }
            : undefined
        }
      >
        {ranges && ranges.length > 0 ? (
          ranges.map((rg, idx) => {
            const p0 = pctFor(rg.from);
            const p1 = pctFor(rg.to);
            if (p1 <= p0) return null;
            return (
              <div
                key={idx}
                className="ui-linear-gauge__range"
                style={
                  isHorizontal
                    ? {
                        insetInlineStart: `${p0}%`,
                        width: `${p1 - p0}%`,
                        background: rg.color,
                      }
                    : {
                        bottom: `${p0}%`,
                        height: `${p1 - p0}%`,
                        background: rg.color,
                      }
                }
              />
            );
          })
        ) : (
          <div
            className="ui-linear-gauge__fill"
            style={
              isHorizontal
                ? { width: `${pctFor(clamped)}%`, background: color }
                : { height: `${pctFor(clamped)}%`, background: color }
            }
          />
        )}

        {allPointers.map((ptr, idx) => {
          const p = pctFor(ptr.value);
          return (
            <span
              key={idx}
              className="ui-linear-gauge__pointer"
              style={
                isHorizontal
                  ? { insetInlineStart: `${p}%`, background: ptr.color ?? color }
                  : { bottom: `${p}%`, background: ptr.color ?? color }
              }
            />
          );
        })}
      </div>

      {showTicks ? (
        <div
          className="ui-linear-gauge__ticks"
          style={isHorizontal ? { width: length } : { height: length }}
        >
          {ticks.map((tv) => {
            const p = pctFor(tv);
            return (
              <span
                key={tv}
                className="ui-linear-gauge__tick"
                style={isHorizontal ? { insetInlineStart: `${p}%` } : { bottom: `${p}%` }}
              >
                {formatValue ? formatValue(tv) : tv}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
