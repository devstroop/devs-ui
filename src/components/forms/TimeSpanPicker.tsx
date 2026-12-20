import type { HTMLAttributes } from "react";

export interface TimeSpanValue {
  hours: number;
  minutes: number;
  seconds: number;
}

export interface TimeSpanPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: TimeSpanValue;
  showSeconds?: boolean;
  disabled?: boolean;
  onChange: (value: TimeSpanValue) => void;
}

export function TimeSpanPicker({
  value,
  showSeconds = true,
  disabled = false,
  onChange,
  className = "",
  style,
  ...rest
}: TimeSpanPickerProps) {
  const field = (label: string, key: keyof TimeSpanValue, max: number) => (
    <label className="ui-timespan-picker__field">
      <span>{label}</span>
      <input
        type="number"
        min={0}
        max={max}
        disabled={disabled}
        value={value[key]}
        onChange={(e) => {
          const n = Math.max(0, Math.min(max, Number(e.target.value) || 0));
          onChange({ ...value, [key]: n });
        }}
        className="ui-input ui-input--mono ui-timespan-picker__input"
      />
    </label>
  );

  return (
    <div className={`ui-timespan-picker ${className}`.trim()} style={style} {...rest}>
      {field("Hours", "hours", 999)}
      <span className="ui-timespan-picker__sep">:</span>
      {field("Min", "minutes", 59)}
      {showSeconds ? (
        <>
          <span className="ui-timespan-picker__sep">:</span>
          {field("Sec", "seconds", 59)}
        </>
      ) : null}
    </div>
  );
}
