import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { Button } from "./Button.js";
import {
  MONTH_NAMES,
  MONTH_SHORT,
  WEEKDAYS,
  addDays,
  addMonthsToIso,
  buildMonthWeeks,
  clamp,
  clampYearMonth,
  formatTimePart,
  getTodayIso,
  isDateDisabled,
  pad2,
  parseIsoDateParts,
  parseIsoTimeParts,
  parseIsoView,
  parseYearRange,
  shiftYearMonth,
  toIsoDate,
  type DisabledDatesMatcher,
} from "./dateUtils.js";

export type { DisabledDatesMatcher };

export type DatePickerSize = "xs" | "sm" | "md" | "lg";
export type DatePickerNavigationMode = "drillDown" | "dropDown";
export type DatePickerHourFormat = "12" | "24";

export interface DateRenderInfo {
  disabled?: boolean;
  className?: string;
  title?: string;
  style?: CSSProperties;
}

export interface DatePickerFooterContext {
  selectToday: () => void;
  clear: () => void;
  close: () => void;
}

type DatePickerBaseProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type" | "size" | "ref"
> & {
  min?: string;
  max?: string;
  size?: DatePickerSize;
  inline?: boolean;
  showDays?: boolean;
  showTime?: boolean;
  timeOnly?: boolean;
  showSeconds?: boolean;
  hourFormat?: DatePickerHourFormat;
  hoursStep?: number;
  minutesStep?: number;
  secondsStep?: number;
  showTimeOkButton?: boolean;
  navigationMode?: DatePickerNavigationMode;
  yearRange?: string;
  initialViewDate?: string;
  showCalendarWeek?: boolean;
  showButton?: boolean;
  showInput?: boolean;
  allowInput?: boolean;
  allowClear?: boolean;
  immediate?: boolean;
  /** @deprecated Custom calendar popup is always enabled; kept for compatibility. */
  calendarPopup?: boolean;
  dateFormat?: (isoDate: string) => string;
  parseInput?: (raw: string) => string | null;
  disabledDates?: DisabledDatesMatcher;
  dateRender?: (isoDate: string) => DateRenderInfo | void;
  footerTemplate?: ReactNode | ((ctx: DatePickerFooterContext) => ReactNode);
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  visible?: boolean;
  onCurrentDateChange?: (isoMonth: string) => void;
  onOkClick?: (value: string) => void;
  ref?: Ref<HTMLInputElement>;
};

export type DatePickerProps =
  | (DatePickerBaseProps & {
      multiple?: false;
      value: string;
      onChange: (value: string) => void;
    })
  | (DatePickerBaseProps & {
      multiple: true;
      value: string[];
      onChange: (value: string[]) => void;
    });

type CalendarViewMode = "days" | "months" | "years";

function defaultFormatSingle(
  iso: string,
  showTime: boolean,
  timeOnly: boolean,
  showDays: boolean,
  hourFormat: DatePickerHourFormat,
  showSeconds: boolean,
): string {
  if (!iso) return "";
  if (timeOnly) {
    const t = parseIsoTimeParts(iso);
    if (!t) return iso;
    if (hourFormat === "12") {
      const period = t.hours >= 12 ? "PM" : "AM";
      const h12 = t.hours % 12 || 12;
      return `${pad2(h12)}:${pad2(t.minutes)}${showSeconds ? `:${pad2(t.seconds)}` : ""} ${period}`;
    }
    return formatTimePart(t.hours, t.minutes, t.seconds, showSeconds);
  }
  if (!showDays) {
    const parts = parseIsoDateParts(iso);
    return parts ? `${parts.year}-${pad2(parts.month + 1)}` : iso;
  }
  if (showTime) {
    const parts = parseIsoDateParts(iso);
    const t = parseIsoTimeParts(iso);
    if (parts && t) {
      const dateStr = toIsoDate(parts.year, parts.month, parts.day);
      if (hourFormat === "12") {
        const period = t.hours >= 12 ? "PM" : "AM";
        const h12 = t.hours % 12 || 12;
        return `${dateStr} ${pad2(h12)}:${pad2(t.minutes)}${showSeconds ? `:${pad2(t.seconds)}` : ""} ${period}`;
      }
      return `${dateStr} ${formatTimePart(t.hours, t.minutes, t.seconds, showSeconds)}`;
    }
  }
  return iso;
}

function defaultParseInput(
  raw: string,
  showTime: boolean,
  timeOnly: boolean,
  showDays: boolean,
  showSeconds: boolean,
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (timeOnly) {
    const m12 = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (m12) {
      let h = Number(m12[1]) % 12;
      if (m12[4].toUpperCase() === "PM") h += 12;
      return formatTimePart(h, clamp(Number(m12[2]), 0, 59), clamp(Number(m12[3] ?? 0), 0, 59), showSeconds);
    }
    const t = parseIsoTimeParts(trimmed);
    return t ? formatTimePart(t.hours, t.minutes, t.seconds, showSeconds) : null;
  }

  if (!showDays) {
    const ym = trimmed.match(/^(\d{4})-(\d{2})$/);
    if (ym) {
      const m = Number(ym[2]);
      if (m >= 1 && m <= 12) return `${ym[1]}-${ym[2]}`;
    }
    return null;
  }

  const dtMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?)?$/i,
  );
  if (dtMatch) {
    const year = Number(dtMatch[1]);
    const month = Number(dtMatch[2]) - 1;
    const day = Number(dtMatch[3]);
    const check = new Date(year, month, day);
    if (
      check.getFullYear() !== year ||
      check.getMonth() !== month ||
      check.getDate() !== day
    ) {
      return null;
    }
    const isoDate = toIsoDate(year, month, day);
    if (showTime && dtMatch[4] !== undefined) {
      let h = Number(dtMatch[4]);
      if (dtMatch[7]) {
        h = h % 12;
        if (dtMatch[7].toUpperCase() === "PM") h += 12;
      }
      const min = clamp(Number(dtMatch[5]), 0, 59);
      const sec = clamp(Number(dtMatch[6] ?? 0), 0, 59);
      return `${isoDate}T${formatTimePart(clamp(h, 0, 23), min, sec, showSeconds)}`;
    }
    return isoDate;
  }

  return null;
}

export function DatePicker({
  value,
  multiple = false,
  min,
  max,
  size = "md",
  inline = false,
  showDays = true,
  showTime = false,
  timeOnly = false,
  showSeconds = false,
  hourFormat = "24",
  hoursStep = 1,
  minutesStep = 1,
  secondsStep = 1,
  showTimeOkButton = true,
  navigationMode = "drillDown",
  yearRange,
  initialViewDate,
  showCalendarWeek = false,
  showButton = true,
  showInput = true,
  allowInput = true,
  allowClear = false,
  immediate = false,
  calendarPopup: _calendarPopup,
  dateFormat,
  parseInput,
  disabledDates,
  dateRender,
  footerTemplate,
  placeholder,
  disabled = false,
  readOnly = false,
  invalid = false,
  visible = true,
  onChange,
  onCurrentDateChange,
  onOkClick,
  onFocus,
  onBlur,
  onClick,
  onKeyDown,
  ref,
  className = "",
  style,
  ...rest
}: DatePickerProps) {
  const popupId = useId();
  const singleValue = multiple ? (Array.isArray(value) ? value[0] ?? "" : "") : (value as string);
  const selectedList = multiple ? (Array.isArray(value) ? value : []) : singleValue ? [singleValue] : [];

  const [minYear, maxYear] = parseYearRange(yearRange);
  const initialRefIso = singleValue || initialViewDate || getTodayIso();

  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<CalendarViewMode>(showDays ? "days" : "months");
  const [view, setView] = useState(() => parseIsoView(initialRefIso));
  const [focusedDate, setFocusedDate] = useState<string>(() => {
    const parts = parseIsoDateParts(initialRefIso);
    return parts ? toIsoDate(parts.year, parts.month, parts.day) : getTodayIso();
  });
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [draftInput, setDraftInput] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevSingleValueRef = useRef(singleValue);

  const setMergedInputRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref && "current" in ref) {
      (ref as { current: HTMLInputElement | null }).current = node;
    }
  };

  useEffect(() => {
    setViewMode(showDays ? "days" : "months");
  }, [showDays]);

  useEffect(() => {
    if (multiple || open) return;
    if (singleValue && singleValue !== prevSingleValueRef.current) {
      const parts = parseIsoDateParts(singleValue);
      if (parts) {
        setView({ year: parts.year, month: parts.month });
        setFocusedDate(toIsoDate(parts.year, parts.month, parts.day));
      }
    }
    prevSingleValueRef.current = singleValue;
  }, [singleValue, open, multiple]);

  const closePopup = (restoreFocus = false) => {
    setOpen(false);
    setViewMode(showDays ? "days" : "months");
    if (restoreFocus) {
      (showInput ? inputRef.current : toggleRef.current)?.focus();
    }
  };

  const openPopup = () => {
    if (disabled || readOnly) return;
    setViewMode(showDays ? "days" : "months");
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (inline || !open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popupWidth = panelRef.current?.offsetWidth || 280;
      const popupHeight = panelRef.current?.offsetHeight || 320;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < popupHeight + 8 && rect.top > popupHeight + 8
          ? Math.max(8, rect.top - popupHeight - 4)
          : rect.bottom + 4;
      const left = clamp(rect.left, 8, Math.max(8, window.innerWidth - popupWidth - 8));
      setPos({ top, left });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [inline, open, viewMode, showTime, timeOnly]);

  useEffect(() => {
    if (inline || !open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        closePopup(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePopup(true);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [inline, open, showDays, showInput]);

  const weeks = useMemo(() => buildMonthWeeks(view.year, view.month), [view.year, view.month]);
  const dateMetaMap = useMemo(() => {
    const map = new Map<string, DateRenderInfo | void>();
    if (!dateRender) return map;
    for (const week of weeks) {
      for (const iso of week.days) {
        if (iso) map.set(iso, dateRender(iso));
      }
    }
    return map;
  }, [dateRender, weeks]);
  const getDateMeta = (iso: string): DateRenderInfo | void =>
    dateMetaMap.has(iso) ? dateMetaMap.get(iso) : dateRender?.(iso);

  if (!visible) return null;

  const todayIso = getTodayIso();
  const parsedTime = parseIsoTimeParts(singleValue) ?? { hours: 0, minutes: 0, seconds: 0 };

  const formatSingle = (iso: string) =>
    dateFormat
      ? dateFormat(iso)
      : defaultFormatSingle(iso, showTime, timeOnly, showDays, hourFormat, showSeconds);

  const formattedDisplay = multiple
    ? selectedList.map(formatSingle).join(", ")
    : formatSingle(singleValue);

  const emitSingle = (next: string) => {
    if (disabled || readOnly) return;
    (onChange as (v: string) => void)(next);
  };

  const emitMultiple = (next: string[]) => {
    if (disabled || readOnly) return;
    (onChange as (v: string[]) => void)(next);
  };

  const isCellDisabled = (iso: string): boolean => {
    if (isDateDisabled(iso, min, max, disabledDates)) return true;
    const meta = getDateMeta(iso);
    return Boolean(meta?.disabled);
  };

  const updateView = (nextYear: number, nextMonth: number) => {
    const clamped = clampYearMonth(nextYear, nextMonth, minYear, maxYear);
    setView(clamped);
    onCurrentDateChange?.(`${String(clamped.year).padStart(4, "0")}-${pad2(clamped.month + 1)}`);
  };

  const selectDay = (iso: string) => {
    if (disabled || readOnly || isCellDisabled(iso)) return;
    setFocusedDate(iso);
    if (multiple) {
      const exists = selectedList.some((v) => v.slice(0, 10) === iso);
      const next = exists
        ? selectedList.filter((v) => v.slice(0, 10) !== iso)
        : [...selectedList, iso];
      emitMultiple(next);
      return;
    }

    if (showTime) {
      const t = formatTimePart(
        parsedTime.hours,
        parsedTime.minutes,
        parsedTime.seconds,
        showSeconds,
      );
      emitSingle(`${iso}T${t}`);
      if (!showTimeOkButton && !inline) closePopup(true);
    } else {
      emitSingle(iso);
      if (!inline) closePopup(true);
    }
  };

  const isMonthDisabled = (ym: string): boolean => {
    if (min && ym < min.slice(0, 7)) return true;
    if (max && ym > max.slice(0, 7)) return true;
    if (disabledDates) {
      const parts = parseIsoDateParts(ym);
      if (parts) {
        const daysInMonth = new Date(parts.year, parts.month + 1, 0).getDate();
        for (let d = 1; d <= daysInMonth; d++) {
          if (!isDateDisabled(toIsoDate(parts.year, parts.month, d), undefined, undefined, disabledDates)) {
            return false;
          }
        }
        return true;
      }
    }
    return false;
  };

  const selectMonth = (ym: string) => {
    if (disabled || readOnly || isMonthDisabled(ym)) return;
    if (multiple) {
      const exists = selectedList.some((v) => v.slice(0, 7) === ym);
      const next = exists
        ? selectedList.filter((v) => v.slice(0, 7) !== ym)
        : [...selectedList, ym];
      emitMultiple(next);
      return;
    }
    emitSingle(ym);
    if (!inline) closePopup(true);
  };

  const updateTime = (nextHours: number, nextMinutes: number, nextSeconds: number) => {
    if (disabled || readOnly) return;
    const h = ((nextHours % 24) + 24) % 24;
    const m = ((nextMinutes % 60) + 60) % 60;
    const s = ((nextSeconds % 60) + 60) % 60;
    const t = formatTimePart(h, m, s, showSeconds);
    if (multiple) {
      if (timeOnly) {
        const next = selectedList.length > 0 ? [...selectedList.slice(0, -1), t] : [t];
        emitMultiple(next);
      } else {
        const last = selectedList[selectedList.length - 1];
        const baseDate = last && parseIsoDateParts(last) ? last.slice(0, 10) : todayIso;
        const updated = `${baseDate}T${t}`;
        const next = selectedList.length > 0 ? [...selectedList.slice(0, -1), updated] : [updated];
        emitMultiple(next);
      }
      return;
    }
    if (timeOnly) {
      emitSingle(t);
    } else {
      const baseDate = parseIsoDateParts(singleValue)
        ? singleValue.slice(0, 10)
        : todayIso;
      emitSingle(`${baseDate}T${t}`);
    }
  };

  const commitTextInput = (raw: string) => {
    if (disabled || readOnly || multiple) return;
    if (raw.trim() === "") {
      emitSingle("");
      return;
    }
    const parsed = parseInput
      ? parseInput(raw)
      : defaultParseInput(raw, showTime, timeOnly, showDays, showSeconds);
    if (parsed !== null) {
      if (!timeOnly && showDays && parsed && isCellDisabled(parsed.slice(0, 10))) {
        return;
      }
      emitSingle(parsed);
    }
  };

  const handleClear = () => {
    if (disabled || readOnly) return;
    setDraftInput(null);
    if (multiple) emitMultiple([]);
    else emitSingle("");
    (showInput ? inputRef.current : toggleRef.current)?.focus();
  };

  const handleSelectToday = () => {
    if (timeOnly) {
      const now = new Date();
      updateTime(now.getHours(), now.getMinutes(), now.getSeconds());
    } else if (!showDays) {
      const parts = parseIsoDateParts(todayIso)!;
      updateView(parts.year, parts.month);
      selectMonth(`${parts.year}-${pad2(parts.month + 1)}`);
    } else {
      selectDay(todayIso);
    }
  };

  const moveFocusedDay = (nextIso: string) => {
    const parts = parseIsoDateParts(nextIso);
    if (!parts) return;
    setFocusedDate(nextIso);
    if (parts.year !== view.year || parts.month !== view.month) {
      updateView(parts.year, parts.month);
    }
    requestAnimationFrame(() => {
      panelRef.current
        ?.querySelector<HTMLButtonElement>(`button[data-iso="${nextIso}"]`)
        ?.focus();
    });
  };

  const handleDayKeyDown = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      moveFocusedDay(addDays(iso, 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveFocusedDay(addDays(iso, -1));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveFocusedDay(addDays(iso, 7));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveFocusedDay(addDays(iso, -7));
    } else if (e.key === "Home") {
      e.preventDefault();
      const parts = parseIsoDateParts(iso)!;
      const dow = new Date(parts.year, parts.month, parts.day).getDay();
      moveFocusedDay(addDays(iso, -dow));
    } else if (e.key === "End") {
      e.preventDefault();
      const parts = parseIsoDateParts(iso)!;
      const dow = new Date(parts.year, parts.month, parts.day).getDay();
      moveFocusedDay(addDays(iso, 6 - dow));
    } else if (e.key === "PageUp") {
      e.preventDefault();
      moveFocusedDay(addMonthsToIso(iso, e.shiftKey ? -12 : -1));
    } else if (e.key === "PageDown") {
      e.preventDefault();
      moveFocusedDay(addMonthsToIso(iso, e.shiftKey ? 12 : 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectDay(iso);
    }
  };

  const decadeStart = Math.floor(view.year / 12) * 12;
  const yearOptions = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);
  const selectedDaySet = new Set(selectedList.map((v) => v.slice(0, 10)));
  const selectedMonthIso = singleValue.slice(0, 7);

  const renderCalendarHeader = () => {
    if (navigationMode === "dropDown" && viewMode === "days") {
      return (
        <div className="dx-datepicker__header">
          <button
            type="button"
            className="dx-datepicker__nav-btn"
            aria-label="Previous month"
            onClick={() => {
              const next = shiftYearMonth(view.year, view.month, -1);
              updateView(next.year, next.month);
            }}
          >
            <Icon name="chevron_left" size={16} />
          </button>
          <div className="dx-datepicker__dropdowns">
            <select
              aria-label="Month"
              className="dx-datepicker__select"
              value={view.month}
              onChange={(e) => updateView(view.year, Number(e.target.value))}
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Year"
              className="dx-datepicker__select dx-datepicker__select--year"
              value={view.year}
              onChange={(e) => updateView(Number(e.target.value), view.month)}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="dx-datepicker__nav-btn"
            aria-label="Next month"
            onClick={() => {
              const next = shiftYearMonth(view.year, view.month, 1);
              updateView(next.year, next.month);
            }}
          >
            <Icon name="chevron_right" size={16} />
          </button>
        </div>
      );
    }

    const handlePrev = () => {
      if (viewMode === "days") {
        const next = shiftYearMonth(view.year, view.month, -1);
        updateView(next.year, next.month);
      } else if (viewMode === "months") {
        updateView(view.year - 1, view.month);
      } else {
        updateView(view.year - 12, view.month);
      }
    };

    const handleNext = () => {
      if (viewMode === "days") {
        const next = shiftYearMonth(view.year, view.month, 1);
        updateView(next.year, next.month);
      } else if (viewMode === "months") {
        updateView(view.year + 1, view.month);
      } else {
        updateView(view.year + 12, view.month);
      }
    };

    const titleText =
      viewMode === "days"
        ? `${MONTH_NAMES[view.month]} ${view.year}`
        : viewMode === "months"
          ? String(view.year)
          : `${decadeStart} – ${decadeStart + 11}`;

    const prevLabel =
      viewMode === "days"
        ? "Previous month"
        : viewMode === "months"
          ? "Previous year"
          : "Previous years";
    const nextLabel =
      viewMode === "days"
        ? "Next month"
        : viewMode === "months"
          ? "Next year"
          : "Next years";

    return (
      <div className="dx-datepicker__header">
        <button
          type="button"
          className="dx-datepicker__nav-btn"
          aria-label={prevLabel}
          onClick={handlePrev}
        >
          <Icon name="chevron_left" size={16} />
        </button>
        <button
          type="button"
          className="dx-datepicker__month dx-datepicker__title-btn"
          disabled={viewMode === "years"}
          onClick={() => {
            if (viewMode === "days") setViewMode("months");
            else if (viewMode === "months") setViewMode("years");
          }}
        >
          <span>{titleText}</span>
          {viewMode !== "years" ? <Icon name="unfold_more" size={14} /> : null}
        </button>
        <button
          type="button"
          className="dx-datepicker__nav-btn"
          aria-label={nextLabel}
          onClick={handleNext}
        >
          <Icon name="chevron_right" size={16} />
        </button>
      </div>
    );
  };

  const renderTimePicker = () => {
    const is12 = hourFormat === "12";
    const displayHour = is12 ? parsedTime.hours % 12 || 12 : parsedTime.hours;
    const isPm = parsedTime.hours >= 12;

    return (
      <div className="dx-datepicker__timepicker">
        <div className="dx-datepicker__time-unit">
          <button
            type="button"
            className="dx-datepicker__time-step"
            aria-label="Increment hours"
            disabled={disabled || readOnly}
            onClick={() =>
              updateTime(parsedTime.hours + hoursStep, parsedTime.minutes, parsedTime.seconds)
            }
          >
            <Icon name="expand_less" size={16} />
          </button>
          <span className="dx-datepicker__time-val">{pad2(displayHour)}</span>
          <button
            type="button"
            className="dx-datepicker__time-step"
            aria-label="Decrement hours"
            disabled={disabled || readOnly}
            onClick={() =>
              updateTime(parsedTime.hours - hoursStep, parsedTime.minutes, parsedTime.seconds)
            }
          >
            <Icon name="expand_more" size={16} />
          </button>
        </div>
        <span className="dx-datepicker__time-sep">:</span>
        <div className="dx-datepicker__time-unit">
          <button
            type="button"
            className="dx-datepicker__time-step"
            aria-label="Increment minutes"
            disabled={disabled || readOnly}
            onClick={() =>
              updateTime(parsedTime.hours, parsedTime.minutes + minutesStep, parsedTime.seconds)
            }
          >
            <Icon name="expand_less" size={16} />
          </button>
          <span className="dx-datepicker__time-val">{pad2(parsedTime.minutes)}</span>
          <button
            type="button"
            className="dx-datepicker__time-step"
            aria-label="Decrement minutes"
            disabled={disabled || readOnly}
            onClick={() =>
              updateTime(parsedTime.hours, parsedTime.minutes - minutesStep, parsedTime.seconds)
            }
          >
            <Icon name="expand_more" size={16} />
          </button>
        </div>
        {showSeconds ? (
          <>
            <span className="dx-datepicker__time-sep">:</span>
            <div className="dx-datepicker__time-unit">
              <button
                type="button"
                className="dx-datepicker__time-step"
                aria-label="Increment seconds"
                disabled={disabled || readOnly}
                onClick={() =>
                  updateTime(
                    parsedTime.hours,
                    parsedTime.minutes,
                    parsedTime.seconds + secondsStep,
                  )
                }
              >
                <Icon name="expand_less" size={16} />
              </button>
              <span className="dx-datepicker__time-val">{pad2(parsedTime.seconds)}</span>
              <button
                type="button"
                className="dx-datepicker__time-step"
                aria-label="Decrement seconds"
                disabled={disabled || readOnly}
                onClick={() =>
                  updateTime(
                    parsedTime.hours,
                    parsedTime.minutes,
                    parsedTime.seconds - secondsStep,
                  )
                }
              >
                <Icon name="expand_more" size={16} />
              </button>
            </div>
          </>
        ) : null}
        {is12 ? (
          <button
            type="button"
            className="dx-datepicker__ampm"
            aria-label="Toggle AM/PM"
            disabled={disabled || readOnly}
            onClick={() =>
              updateTime((parsedTime.hours + 12) % 24, parsedTime.minutes, parsedTime.seconds)
            }
          >
            {isPm ? "PM" : "AM"}
          </button>
        ) : null}
        {showTimeOkButton && !inline ? (
          <Button
            size="xs"
            severity="primary"
            variant="flat"
            onClick={() => {
              onOkClick?.(singleValue);
              closePopup(true);
            }}
          >
            OK
          </Button>
        ) : null}
      </div>
    );
  };

  const footerContent =
    typeof footerTemplate === "function"
      ? footerTemplate({
          selectToday: handleSelectToday,
          clear: handleClear,
          close: () => closePopup(true),
        })
      : footerTemplate;

  const panelContent = (
    <>
      {!timeOnly ? (
        <>
          {renderCalendarHeader()}
          {viewMode === "days" ? (
            <div
              className={`dx-datepicker__grid ${showCalendarWeek ? "dx-datepicker__grid--weeks" : ""}`.trim()}
              role="grid"
            >
              {showCalendarWeek ? (
                <span className="dx-datepicker__weekday dx-datepicker__week-col">Wk</span>
              ) : null}
              {WEEKDAYS.map((w) => (
                <span key={w} className="dx-datepicker__weekday" role="columnheader">
                  {w}
                </span>
              ))}
              {weeks.map((week, wIdx) => (
                <div key={`w-${wIdx}`} className="dx-datepicker__week-row" role="row">
                  {showCalendarWeek ? (
                    <span className="dx-datepicker__week-num">{week.weekNumber}</span>
                  ) : null}
                  {week.days.map((iso, dIdx) => {
                    if (!iso) return <span key={`empty-${wIdx}-${dIdx}`} />;
                    const dayNum = Number(iso.slice(8, 10));
                    const meta = getDateMeta(iso);
                    const dayDisabled = isDateDisabled(iso, min, max, disabledDates) || Boolean(meta?.disabled);
                    const isSelected = selectedDaySet.has(iso);
                    const isToday = iso === todayIso;
                    const isFocused = iso === focusedDate;
                    return (
                      <button
                        key={iso}
                        type="button"
                        data-iso={iso}
                        disabled={dayDisabled}
                        tabIndex={isFocused ? 0 : -1}
                        aria-pressed={isSelected}
                        aria-current={isToday ? "date" : undefined}
                        title={meta?.title}
                        style={meta?.style}
                        className={[
                          "dx-datepicker__day",
                          isSelected ? "dx-datepicker__day--selected" : "",
                          isToday ? "dx-datepicker__day--today" : "",
                          meta?.className ?? "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onKeyDown={(e) => handleDayKeyDown(e, iso)}
                        onClick={() => selectDay(iso)}
                      >
                        {dayNum}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : viewMode === "months" ? (
            <div className="dx-datepicker__months" role="group" aria-label="Months">
              {MONTH_SHORT.map((label, mIdx) => {
                const ym = `${String(view.year).padStart(4, "0")}-${pad2(mIdx + 1)}`;
                const isSelected = multiple
                  ? selectedList.some((v) => v.slice(0, 7) === ym)
                  : selectedMonthIso === ym;
                const monthDisabled = isMonthDisabled(ym);
                return (
                  <button
                    key={label}
                    type="button"
                    disabled={monthDisabled}
                    aria-pressed={isSelected}
                    className={`dx-datepicker__cell ${isSelected ? "dx-datepicker__cell--selected" : ""}`.trim()}
                    onClick={() => {
                      updateView(view.year, mIdx);
                      if (!showDays) {
                        selectMonth(ym);
                      } else {
                        setViewMode("days");
                      }
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="dx-datepicker__years" role="group" aria-label="Years">
              {Array.from({ length: 12 }, (_, i) => decadeStart + i).map((y) => {
                const outOfBounds = y < minYear || y > maxYear;
                const isSelected = view.year === y;
                return (
                  <button
                    key={y}
                    type="button"
                    disabled={outOfBounds}
                    aria-pressed={isSelected}
                    className={`dx-datepicker__cell ${isSelected ? "dx-datepicker__cell--selected" : ""}`.trim()}
                    onClick={() => {
                      updateView(y, view.month);
                      setViewMode("months");
                    }}
                  >
                    {y}
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : null}

      {showTime || timeOnly ? renderTimePicker() : null}

      {footerContent ? <div className="dx-datepicker__footer">{footerContent}</div> : null}
    </>
  );

  if (inline) {
    return (
      <div
        ref={panelRef}
        className={`dx-datepicker__inline ${disabled ? "dx-datepicker--disabled" : ""} ${className}`.trim()}
        style={style}
        {...(rest as HTMLAttributes<HTMLDivElement>)}
      >
        {panelContent}
      </div>
    );
  }

  const hasValue = multiple ? selectedList.length > 0 : Boolean(singleValue);
  const showClearBtn = allowClear && hasValue && !disabled && !readOnly;
  const sizeClass = size !== "md" ? `dx-datepicker--${size}` : "";
  const inputSizeClass = size !== "md" ? `dx-input--${size}` : "";
  const defaultPlaceholder = timeOnly
    ? showSeconds
      ? "HH:mm:ss"
      : "HH:mm"
    : !showDays
      ? "YYYY-MM"
      : showTime
        ? "YYYY-MM-DD HH:mm"
        : "YYYY-MM-DD";

  const canTypeInput = allowInput && !multiple && (!dateFormat || Boolean(parseInput));

  const handleInputFocus = (e: FocusEvent<HTMLInputElement>) => {
    if (canTypeInput && !readOnly) {
      setDraftInput(formattedDisplay);
    }
    onFocus?.(e);
  };

  const handleInputBlur = (e: FocusEvent<HTMLInputElement>) => {
    if (canTypeInput && draftInput !== null && !immediate) {
      commitTextInput(draftInput);
    }
    setDraftInput(null);
    onBlur?.(e);
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    if (e.altKey && e.key === "ArrowDown") {
      e.preventDefault();
      openPopup();
    } else if (e.key === "Enter") {
      if (canTypeInput && draftInput !== null) {
        commitTextInput(draftInput);
        setDraftInput(null);
      } else if (!open && !readOnly) {
        openPopup();
      }
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closePopup(true);
    }
  };

  const showPopup = open && !disabled && !readOnly && typeof document !== "undefined" && Boolean(document.body);

  return (
    <div
      ref={rootRef}
      className={[
        "dx-datepicker",
        sizeClass,
        !showInput ? "dx-datepicker--button-only" : "",
        showClearBtn ? "dx-datepicker--has-clear" : "",
        !showButton ? "dx-datepicker--no-button" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {showInput ? (
        <input
          {...rest}
          ref={setMergedInputRef}
          type="text"
          value={draftInput !== null ? draftInput : formattedDisplay}
          placeholder={placeholder ?? defaultPlaceholder}
          disabled={disabled}
          readOnly={readOnly || !canTypeInput}
          aria-invalid={invalid || undefined}
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          className={`dx-input dx-input--mono dx-datepicker__input ${inputSizeClass}`.trim()}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented && (!showButton || !canTypeInput) && !disabled && !readOnly) {
              openPopup();
            }
          }}
          onKeyDown={handleInputKeyDown}
          onChange={(e) => {
            if (readOnly || !canTypeInput) return;
            const next = e.target.value;
            setDraftInput(next);
            if (immediate) {
              commitTextInput(next);
            }
          }}
        />
      ) : null}

      {showClearBtn ? (
        <button
          type="button"
          aria-label="Clear date"
          className="dx-datepicker__clear"
          onClick={handleClear}
        >
          <Icon name="close" size={14} />
        </button>
      ) : null}

      {showButton ? (
        <button
          ref={toggleRef}
          type="button"
          disabled={disabled || readOnly}
          aria-label={timeOnly ? "Open time picker" : "Open calendar"}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          className={`dx-datepicker__toggle ${!showInput ? "dx-datepicker__toggle--standalone" : ""}`.trim()}
          onClick={() => {
            if (disabled || readOnly) return;
            if (open) closePopup(false);
            else openPopup();
          }}
        >
          <Icon name={timeOnly ? "schedule" : "calendar_month"} size={size === "xs" || size === "sm" ? 14 : 16} />
        </button>
      ) : null}

      {showPopup
        ? createPortal(
            <div
              ref={panelRef}
              id={popupId}
              role="dialog"
              aria-label={timeOnly ? "Choose time" : "Choose date"}
              className="dx-datepicker__popup"
              style={
                pos
                  ? { top: pos.top, left: pos.left }
                  : { top: -9999, left: -9999, visibility: "hidden" }
              }
              onMouseDown={(e) => e.stopPropagation()}
            >
              {panelContent}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
