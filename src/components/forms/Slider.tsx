import { forwardRef, type InputHTMLAttributes } from "react";

export type SliderOrientation = "horizontal" | "vertical";

export interface SliderProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange" | "type" | "min" | "max" | "step" | "disabled"
  > {
  value?: number;
  range?: boolean;
  rangeValue?: [number, number];
  orientation?: SliderOrientation;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  readOnly?: boolean;
  showValue?: boolean;
  onChange?: (value: number) => void;
  onRangeChange?: (value: [number, number]) => void;
}

export function Slider({
  value = 0,
  range = false,
  rangeValue,
  orientation = "horizontal",
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  readOnly = false,
  showValue = false,
  onChange,
  onRangeChange,
  className = "",
  style,
  ...rest
}: SliderProps) {
  const isVertical = orientation === "vertical";
  const span = max - min || 1;

  if (range) {
    const low = rangeValue ? rangeValue[0] : min;
    const high = rangeValue ? rangeValue[1] : max;
    const lowPct = Math.max(0, Math.min(100, ((low - min) / span) * 100));
    const highPct = Math.max(0, Math.min(100, ((high - min) / span) * 100));

    return (
      <div
        className={`ui-slider ui-slider--range ${isVertical ? "ui-slider--vertical" : ""} ${className}`.trim()}
        style={style}
      >
        <div className="ui-slider__range-track">
          <div
            className="ui-slider__range-fill"
            style={
              isVertical
                ? { bottom: `${lowPct}%`, height: `${Math.max(0, highPct - lowPct)}%` }
                : { insetInlineStart: `${lowPct}%`, width: `${Math.max(0, highPct - lowPct)}%` }
            }
          />
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={low}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            aria-orientation={orientation}
            aria-label={rest["aria-label"] ? `${rest["aria-label"]} minimum` : "Minimum value"}
            onChange={(e) => {
              if (readOnly) return;
              const nextLow = Math.min(Number(e.target.value), high);
              onRangeChange?.([nextLow, high]);
            }}
            className="ui-slider__input ui-slider__input--thumb"
          />
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={high}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            aria-orientation={orientation}
            aria-label={rest["aria-label"] ? `${rest["aria-label"]} maximum` : "Maximum value"}
            onChange={(e) => {
              if (readOnly) return;
              const nextHigh = Math.max(Number(e.target.value), low);
              onRangeChange?.([low, nextHigh]);
            }}
            className="ui-slider__input ui-slider__input--thumb"
          />
        </div>
        {showValue ? (
          <span className="ui-slider__value">
            {low}–{high}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`ui-slider ${isVertical ? "ui-slider--vertical" : ""} ${className}`.trim()}
      style={style}
    >
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-readonly={readOnly || undefined}
        aria-orientation={orientation}
        onChange={(e) => {
          if (readOnly) return;
          onChange?.(Number(e.target.value));
        }}
        className="ui-slider__input"
        {...rest}
      />
      {showValue ? <span className="ui-slider__value">{value}</span> : null}
    </div>
  );
}
