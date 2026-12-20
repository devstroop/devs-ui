import type { HTMLAttributes } from "react";
import { DatePicker, type DisabledDatesMatcher } from "./DatePicker.js";

export interface DateRangeValue {
  start: string;
  end: string;
}

export interface DateRangePickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: DateRangeValue;
  min?: string;
  max?: string;
  calendarPopup?: boolean;
  dateFormat?: (isoDate: string) => string;
  disabledDates?: DisabledDatesMatcher;
  disabled?: boolean;
  readOnly?: boolean;
  onChange: (value: DateRangeValue) => void;
}

export function DateRangePicker({
  value,
  min,
  max,
  calendarPopup = false,
  dateFormat,
  disabledDates,
  disabled = false,
  readOnly = false,
  onChange,
  className = "",
  style,
  ...rest
}: DateRangePickerProps) {
  return (
    <div className={`ui-daterange ${className}`.trim()} style={style} {...rest}>
      <DatePicker
        value={value.start}
        min={min}
        max={value.end || max}
        calendarPopup={calendarPopup}
        dateFormat={dateFormat}
        disabledDates={disabledDates}
        disabled={disabled}
        readOnly={readOnly}
        aria-label="Start date"
        onChange={(start) => onChange({ ...value, start })}
      />
      <span className="ui-daterange__sep">to</span>
      <DatePicker
        value={value.end}
        min={value.start || min}
        max={max}
        calendarPopup={calendarPopup}
        dateFormat={dateFormat}
        disabledDates={disabledDates}
        disabled={disabled}
        readOnly={readOnly}
        aria-label="End date"
        onChange={(end) => onChange({ ...value, end })}
      />
    </div>
  );
}
