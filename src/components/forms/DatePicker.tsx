import { useEffect, useLayoutEffect, useRef, useState, type InputHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { ChevronLeft, ChevronRight } from "../fundamentals/Icons.js";

export type DisabledDatesMatcher = string[] | ((isoDate: string) => boolean);

export interface DatePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: string;
  min?: string;
  max?: string;
  showTime?: boolean;
  calendarPopup?: boolean;
  dateFormat?: (isoDate: string) => string;
  disabledDates?: DisabledDatesMatcher;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  onChange: (value: string) => void;
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseIsoDate(iso: string): { year: number; month: number } {
  const m = iso.match(/^(\d{4})-(\d{2})/);
  if (m) return { year: Number(m[1]), month: Number(m[2]) - 1 };
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

function isDateDisabled(iso: string, min?: string, max?: string, disabledDates?: DisabledDatesMatcher): boolean {
  if (min && iso < min.slice(0, 10)) return true;
  if (max && iso > max.slice(0, 10)) return true;
  if (Array.isArray(disabledDates)) return disabledDates.includes(iso);
  if (typeof disabledDates === "function") return disabledDates(iso);
  return false;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function DatePicker({
  value,
  min,
  max,
  showTime = false,
  calendarPopup = false,
  dateFormat,
  disabledDates,
  disabled = false,
  readOnly = false,
  invalid = false,
  onChange,
  onFocus,
  onBlur,
  className = "",
  style,
  ...rest
}: DatePickerProps) {
  const hasDisabledDates = Array.isArray(disabledDates)
    ? disabledDates.length > 0
    : Boolean(disabledDates);
  const useCustomPopup = calendarPopup || Boolean(dateFormat) || hasDisabledDates;
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [view, setView] = useState(() => parseIsoDate(value));
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) setView(parseIsoDate(value));
  }, [value]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({
        top: rect.bottom + 4,
        left: Math.min(rect.left, Math.max(8, window.innerWidth - 270)),
      });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!useCustomPopup) {
    return (
      <input
        type={showTime ? "datetime-local" : "date"}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onChange={(e) => {
          if (!readOnly) onChange(e.target.value);
        }}
        className={`ui-input ui-input--mono ${className}`.trim()}
        style={style}
        {...rest}
      />
    );
  }

  const firstDay = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const monthLabel = new Date(view.year, view.month, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });
  const selectedDay = value.slice(0, 10);
  const formattedDisplay = dateFormat && value && !focused ? dateFormat(value) : value;

  const shiftMonth = (delta: number) => {
    const d = new Date(view.year, view.month + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Choose date"
      className="ui-datepicker__popup"
      style={
        pos
          ? { top: pos.top, left: pos.left }
          : { top: -9999, left: -9999, visibility: "hidden" }
      }
    >
      <div className="ui-datepicker__header">
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          aria-label="Previous month"
          onClick={() => shiftMonth(-1)}
        >
          <ChevronLeft size={14} />
        </button>
        <strong className="ui-datepicker__month">{monthLabel}</strong>
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
        >
          <ChevronRight size={14} />
        </button>
      </div>
      <div className="ui-datepicker__grid">
        {WEEKDAYS.map((w) => (
          <span key={w} className="ui-datepicker__weekday">
            {w}
          </span>
        ))}
        {Array.from({ length: firstDay }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const iso = toIsoDate(view.year, view.month, day);
          const dayDisabled = isDateDisabled(iso, min, max, disabledDates);
          const isSelected = iso === selectedDay;
          return (
            <button
              key={iso}
              type="button"
              disabled={dayDisabled}
              aria-pressed={isSelected}
              className={`ui-datepicker__day ${isSelected ? "ui-datepicker__day--selected" : ""}`.trim()}
              onClick={() => {
                const suffix = showTime && value.includes("T") ? value.slice(10) : "";
                onChange(`${iso}${suffix}`);
                setOpen(false);
              }}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={`ui-datepicker ${className}`.trim()} style={style}>
      <input
        type={dateFormat && !focused ? "text" : showTime ? "datetime-local" : "date"}
        value={formattedDisplay}
        min={!dateFormat || focused ? min : undefined}
        max={!dateFormat || focused ? max : undefined}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        onChange={(e) => {
          if (readOnly) return;
          const next = e.target.value;
          if (!next || !isDateDisabled(next.slice(0, 10), min, max, disabledDates)) {
            onChange(next);
          }
        }}
        className="ui-input ui-input--mono ui-datepicker__input"
        {...rest}
      />
      <button
        type="button"
        disabled={disabled || readOnly}
        aria-label="Open calendar"
        aria-expanded={open}
        className="ui-datepicker__toggle"
        onClick={() => {
          if (!disabled && !readOnly) setOpen((v) => !v);
        }}
      >
        <Icon name="calendar_month" size={14} />
      </button>
      {open && !disabled && !readOnly && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
