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
  visible?: boolean;
  showValue?: boolean;
  handleLabel?: string;
  minHandleLabel?: string;
  maxHandleLabel?: string;
  onChange?: (value: number) => void;
  onRangeChange?: (value: [number, number]) => void;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    value = 0,
    range = false,
    rangeValue,
    orientation = "horizontal",
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    readOnly = false,
    visible = true,
    showValue = false,
    handleLabel,
    minHandleLabel,
    maxHandleLabel,
    onChange,
    onRangeChange,
    className = "",
    style,
    "aria-label": ariaLabel,
    ...rest
  },
  ref,
) {
  if (!visible) return null;

  const isVertical = orientation === "vertical";
  const span = max - min || 1;

  if (range) {
    const low = rangeValue ? rangeValue[0] : min;
    const high = rangeValue ? rangeValue[1] : max;
    const lowPct = Math.max(0, Math.min(100, ((low - min) / span) * 100));
    const highPct = Math.max(0, Math.min(100, ((high - min) / span) * 100));
    const resolvedMinLabel =
      minHandleLabel ?? (ariaLabel ? `${ariaLabel} minimum` : "Minimum value");
    const resolvedMaxLabel =
      maxHandleLabel ?? (ariaLabel ? `${ariaLabel} maximum` : "Maximum value");

    return (
      <div
        role={ariaLabel ? "group" : undefined}
        aria-label={ariaLabel}
        className={`dx-slider dx-slider--range ${isVertical ? "dx-slider--vertical" : ""} ${className}`.trim()}
        style={style}
      >
        <div className="dx-slider__range-track">
          <div
            className="dx-slider__range-fill"
            style={
              isVertical
                ? { bottom: `${lowPct}%`, height: `${Math.max(0, highPct - lowPct)}%` }
                : { insetInlineStart: `${lowPct}%`, width: `${Math.max(0, highPct - lowPct)}%` }
            }
          />
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={low}
            disabled={disabled}
            aria-readonly={readOnly || undefined}
            aria-orientation={orientation}
            aria-label={resolvedMinLabel}
            onChange={(e) => {
              if (readOnly) return;
              const nextLow = Math.min(Number(e.target.value), high);
              onRangeChange?.([nextLow, high]);
            }}
            className="dx-slider__input dx-slider__input--thumb"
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
            aria-label={resolvedMaxLabel}
            onChange={(e) => {
              if (readOnly) return;
              const nextHigh = Math.max(Number(e.target.value), low);
              onRangeChange?.([low, nextHigh]);
            }}
            className="dx-slider__input dx-slider__input--thumb"
          />
        </div>
        {showValue ? (
          <span className="dx-slider__value">
            {low}–{high}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`dx-slider ${isVertical ? "dx-slider--vertical" : ""} ${className}`.trim()}
      style={style}
    >
      <input
        ref={ref}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-readonly={readOnly || undefined}
        aria-orientation={orientation}
        aria-label={handleLabel ?? ariaLabel}
        onChange={(e) => {
          if (readOnly) return;
          onChange?.(Number(e.target.value));
        }}
        className="dx-slider__input"
        {...rest}
      />
      {showValue ? <span className="dx-slider__value">{value}</span> : null}
    </div>
  );
});

Slider.displayName = "Slider";
