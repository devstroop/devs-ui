import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import type {
  DatePickerNavigationMode,
  DatePickerSize,
  DateRenderInfo,
  DisabledDatesMatcher,
} from "./DatePicker.js";
import {
  MONTH_NAMES,
  MONTH_SHORT,
  WEEKDAYS,
  addDays,
  addMonthsToIso,
  buildMonthWeeks,
  clamp,
  clampYearMonth,
  getTodayIso,
  isDateDisabled,
  parseIsoDateParts,
  parseIsoView,
  parseYearRange,
  shiftYearMonth,
  toIsoDate,
} from "./dateUtils.js";

export interface DateRangeValue {
  start: string;
  end: string;
}

export interface DateRangePickerFooterContext {
  clear: () => void;
  close: () => void;
}

export interface DateRangePickerProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "onChange" | "onFocus" | "onBlur" | "onClick" | "onKeyDown" | "ref"
  > {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  onFocus?: (e: FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  onClick?: (e: ReactMouseEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  min?: string;
  max?: string;
  displayMonths?: number;
  separator?: string;
  navigationMode?: DatePickerNavigationMode;
  yearRange?: string;
  initialViewDate?: string;
  showCalendarWeek?: boolean;
  inline?: boolean;
  allowClear?: boolean;
  allowInput?: boolean;
  showButton?: boolean;
  size?: DatePickerSize;
  /** @deprecated Multi-month calendar popup is always enabled; kept for compatibility. */
  calendarPopup?: boolean;
  dateFormat?: (isoDate: string) => string;
  parseInput?: (raw: string) => DateRangeValue | null;
  disabledDates?: DisabledDatesMatcher;
  dateRender?: (isoDate: string) => DateRenderInfo | void;
  footerTemplate?: ReactNode | ((ctx: DateRangePickerFooterContext) => ReactNode);
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  visible?: boolean;
  ref?: Ref<HTMLInputElement>;
}

type RangeViewMode = "days" | "months" | "years";

function parseStrictIsoDate(raw: string): string | null {
  const m = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  const check = new Date(year, month, day);
  if (check.getFullYear() !== year || check.getMonth() !== month || check.getDate() !== day) {
    return null;
  }
  return toIsoDate(year, month, day);
}

export function DateRangePicker({
  value,
  onChange,
  onFocus,
  onBlur,
  onClick,
  onKeyDown,
  min,
  max,
  displayMonths = 2,
  separator = " - ",
  navigationMode = "drillDown",
  yearRange,
  initialViewDate,
  showCalendarWeek = false,
  inline = false,
  allowClear = false,
  allowInput = true,
  showButton = true,
  size = "md",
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
  ref,
  className = "",
  style,
  ...rest
}: DateRangePickerProps) {
  const popupId = useId();
  const monthsCount = clamp(Math.floor(displayMonths), 1, 6);
  const [minYear, maxYear] = parseYearRange(yearRange);
  const initialRefIso = value.start || initialViewDate || getTodayIso();

  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<RangeViewMode>("days");
  const [view, setView] = useState(() => parseIsoView(initialRefIso));
  const [pendingStart, setPendingStart] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [focusedDate, setFocusedDate] = useState<string>(() => {
    const parts = parseIsoDateParts(initialRefIso);
    return parts ? toIsoDate(parts.year, parts.month, parts.day) : getTodayIso();
  });
  const [draftInput, setDraftInput] = useState<string | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const setMergedInputRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref && "current" in ref) {
      (ref as { current: HTMLInputElement | null }).current = node;
    }
  };

  useEffect(() => {
    if (!open && value.start) {
      const parts = parseIsoDateParts(value.start);
      if (parts) {
        setView({ year: parts.year, month: parts.month });
        setFocusedDate(toIsoDate(parts.year, parts.month, parts.day));
      }
    }
  }, [value.start, open]);

  const closePopup = (restoreFocus = false) => {
    setOpen(false);
    setPendingStart(null);
    setHoveredDate(null);
    setViewMode("days");
    if (restoreFocus) {
      inputRef.current?.focus();
    }
  };

  const openPopup = () => {
    if (disabled || readOnly) return;
    setPendingStart(null);
    setHoveredDate(null);
    setViewMode("days");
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
      const popupWidth = panelRef.current?.offsetWidth || monthsCount * 268;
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
  }, [inline, open, monthsCount, viewMode]);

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
  }, [inline, open]);

  const monthPanels = useMemo(
    () =>
      Array.from({ length: monthsCount }, (_, offset) => {
        const panelDate = shiftYearMonth(view.year, view.month, offset);
        return { panelDate, weeks: buildMonthWeeks(panelDate.year, panelDate.month) };
      }),
    [view.year, view.month, monthsCount],
  );
  const dateMetaMap = useMemo(() => {
    const map = new Map<string, DateRenderInfo | void>();
    if (!dateRender) return map;
    for (const panel of monthPanels) {
      for (const week of panel.weeks) {
        for (const iso of week.days) {
          if (iso) map.set(iso, dateRender(iso));
        }
      }
    }
    return map;
  }, [dateRender, monthPanels]);
  const getDateMeta = (iso: string): DateRenderInfo | void =>
    dateMetaMap.has(iso) ? dateMetaMap.get(iso) : dateRender?.(iso);

  if (!visible) return null;

  const todayIso = getTodayIso();
  const fmt = (iso: string) => (iso ? (dateFormat ? dateFormat(iso) : iso) : "");
  const formattedDisplay =
    value.start || value.end
      ? `${fmt(value.start)}${value.end ? `${separator}${fmt(value.end)}` : ""}`
      : "";

  const isCellDisabled = (iso: string): boolean => {
    if (isDateDisabled(iso, min, max, disabledDates)) return true;
    return Boolean(getDateMeta(iso)?.disabled);
  };

  const handleDaySelect = (iso: string) => {
    if (disabled || readOnly || isCellDisabled(iso)) return;
    setFocusedDate(iso);

    if (pendingStart === null || iso < pendingStart) {
      // First click or clicking before pending start begins a new selection (Radzen behavior)
      setPendingStart(iso);
      setHoveredDate(null);
      onChange({ start: iso, end: "" });
      return;
    }

    // Clicking the pending start date again explicitly completes a single-day range;
    // clicking a later date completes the multi-day range.
    const nextRange =
      iso === pendingStart ? { start: iso, end: iso } : { start: pendingStart, end: iso };
    onChange(nextRange);
    setPendingStart(null);
    setHoveredDate(null);
    if (!inline) closePopup(true);
  };

  const handleClear = () => {
    if (disabled || readOnly) return;
    setPendingStart(null);
    setHoveredDate(null);
    setDraftInput(null);
    onChange({ start: "", end: "" });
    inputRef.current?.focus();
  };

  const commitParsedRange = (startRaw: string, endRaw: string) => {
    const first = startRaw ? parseStrictIsoDate(startRaw) : null;
    const second = endRaw ? parseStrictIsoDate(endRaw) : null;
    if (first && second) {
      const [sIso, eIso] = first <= second ? [first, second] : [second, first];
      if (!isCellDisabled(sIso) && !isCellDisabled(eIso)) {
        onChange({ start: sIso, end: eIso });
      }
    } else if (first && !endRaw) {
      if (!isCellDisabled(first)) {
        onChange({ start: first, end: "" });
      }
    }
  };

  const commitTextInput = (raw: string) => {
    if (disabled || readOnly) return;
    const trimmed = raw.trim();
    if (!trimmed) {
      onChange({ start: "", end: "" });
      return;
    }
    if (parseInput) {
      const parsed = parseInput(trimmed);
      if (!parsed) return;
      if (!parsed.start && !parsed.end) {
        onChange({ start: "", end: "" });
        return;
      }
      commitParsedRange(parsed.start, parsed.end);
      return;
    }
    const parts = trimmed.split(separator).map((s) => s.trim());
    commitParsedRange(parts[0] ?? "", parts[1] ?? "");
  };

  const moveFocusedDay = (nextIso: string) => {
    const parts = parseIsoDateParts(nextIso);
    if (!parts) return;
    setFocusedDate(nextIso);
    const firstMonthKey = view.year * 12 + view.month;
    const lastMonthKey = firstMonthKey + monthsCount - 1;
    const targetKey = parts.year * 12 + parts.month;
    if (targetKey < firstMonthKey) {
      setView(clampYearMonth(parts.year, parts.month, minYear, maxYear));
    } else if (targetKey > lastMonthKey) {
      const shifted = shiftYearMonth(parts.year, parts.month, -(monthsCount - 1));
      setView(clampYearMonth(shifted.year, shifted.month, minYear, maxYear));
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
      handleDaySelect(iso);
    }
  };

  const activeStart = pendingStart ?? value.start;
  const activeEnd =
    pendingStart !== null
      ? hoveredDate && hoveredDate >= pendingStart
        ? hoveredDate
        : ""
      : value.end;

  const decadeStart = Math.floor(view.year / 12) * 12;
  const yearOptions = Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i);
  const canDrill = navigationMode === "drillDown";

  const footerContent =
    typeof footerTemplate === "function"
      ? footerTemplate({ clear: handleClear, close: () => closePopup(true) })
      : footerTemplate;

  const renderPanelContent = () => {
    if (viewMode === "months") {
      return (
        <>
          <div className="ui-datepicker__header">
            <button
              type="button"
              className="ui-datepicker__nav-btn"
              aria-label="Previous year"
              onClick={() => setView((v) => ({ ...v, year: clamp(v.year - 1, minYear, maxYear) }))}
            >
              <Icon name="chevron_left" size={16} />
            </button>
            <button
              type="button"
              className="ui-datepicker__month ui-datepicker__title-btn"
              onClick={() => setViewMode("years")}
            >
              <span>{view.year}</span>
              <Icon name="unfold_more" size={14} />
            </button>
            <button
              type="button"
              className="ui-datepicker__nav-btn"
              aria-label="Next year"
              onClick={() => setView((v) => ({ ...v, year: clamp(v.year + 1, minYear, maxYear) }))}
            >
              <Icon name="chevron_right" size={16} />
            </button>
          </div>
          <div className="ui-datepicker__months" role="group" aria-label="Months">
            {MONTH_SHORT.map((label, mIdx) => (
              <button
                key={label}
                type="button"
                className={`ui-datepicker__cell ${view.month === mIdx ? "ui-datepicker__cell--selected" : ""}`.trim()}
                onClick={() => {
                  setView((v) => ({ ...v, month: mIdx }));
                  setViewMode("days");
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      );
    }

    if (viewMode === "years") {
      return (
        <>
          <div className="ui-datepicker__header">
            <button
              type="button"
              className="ui-datepicker__nav-btn"
              aria-label="Previous years"
              onClick={() => setView((v) => ({ ...v, year: clamp(v.year - 12, minYear, maxYear) }))}
            >
              <Icon name="chevron_left" size={16} />
            </button>
            <span className="ui-datepicker__month">
              {decadeStart} – {decadeStart + 11}
            </span>
            <button
              type="button"
              className="ui-datepicker__nav-btn"
              aria-label="Next years"
              onClick={() => setView((v) => ({ ...v, year: clamp(v.year + 12, minYear, maxYear) }))}
            >
              <Icon name="chevron_right" size={16} />
            </button>
          </div>
          <div className="ui-datepicker__years" role="group" aria-label="Years">
            {Array.from({ length: 12 }, (_, i) => decadeStart + i).map((y) => (
              <button
                key={y}
                type="button"
                disabled={y < minYear || y > maxYear}
                className={`ui-datepicker__cell ${view.year === y ? "ui-datepicker__cell--selected" : ""}`.trim()}
                onClick={() => {
                  setView((v) => ({ ...v, year: y }));
                  setViewMode("months");
                }}
              >
                {y}
              </button>
            ))}
          </div>
        </>
      );
    }

    const visibleDays = monthPanels.flatMap((p) =>
      p.weeks.flatMap((w) => w.days.filter((d): d is string => d !== null)),
    );
    const focusedIdx = visibleDays.indexOf(focusedDate);
    let tabStopIso = "";
    if (focusedIdx >= 0 && !isCellDisabled(focusedDate)) {
      tabStopIso = focusedDate;
    } else if (focusedIdx >= 0) {
      for (let dist = 1; dist < visibleDays.length; dist++) {
        const after = visibleDays[focusedIdx + dist];
        if (after && !isCellDisabled(after)) {
          tabStopIso = after;
          break;
        }
        const before = visibleDays[focusedIdx - dist];
        if (before && !isCellDisabled(before)) {
          tabStopIso = before;
          break;
        }
      }
    } else {
      tabStopIso = visibleDays.find((iso) => !isCellDisabled(iso)) ?? "";
    }

    return (
      <div
        className="ui-daterange__months"
        onMouseLeave={() => {
          if (pendingStart !== null) setHoveredDate(null);
        }}
      >
        {monthPanels.map(({ panelDate, weeks }, offset) => {
          const isFirst = offset === 0;
          const isLast = offset === monthsCount - 1;
          return (
            <div key={`${panelDate.year}-${panelDate.month}`} className="ui-daterange__month-panel">
              <div className="ui-datepicker__header">
                {isFirst ? (
                  <button
                    type="button"
                    className="ui-datepicker__nav-btn"
                    aria-label="Previous month"
                    onClick={() => {
                      const prev = shiftYearMonth(view.year, view.month, -1);
                      setView(clampYearMonth(prev.year, prev.month, minYear, maxYear));
                    }}
                  >
                    <Icon name="chevron_left" size={16} />
                  </button>
                ) : (
                  <span className="ui-datepicker__nav-spacer" />
                )}

                {canDrill ? (
                  <button
                    type="button"
                    className="ui-datepicker__month ui-datepicker__title-btn"
                    onClick={() => {
                      setView(panelDate);
                      setViewMode("months");
                    }}
                  >
                    <span>
                      {MONTH_NAMES[panelDate.month]} {panelDate.year}
                    </span>
                    <Icon name="unfold_more" size={14} />
                  </button>
                ) : isFirst ? (
                  <div className="ui-datepicker__dropdowns">
                    <select
                      aria-label="Month"
                      className="ui-datepicker__select"
                      value={view.month}
                      onChange={(e) =>
                        setView(clampYearMonth(view.year, Number(e.target.value), minYear, maxYear))
                      }
                    >
                      {MONTH_NAMES.map((name, idx) => (
                        <option key={name} value={idx}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Year"
                      className="ui-datepicker__select ui-datepicker__select--year"
                      value={view.year}
                      onChange={(e) =>
                        setView(clampYearMonth(Number(e.target.value), view.month, minYear, maxYear))
                      }
                    >
                      {yearOptions.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <strong className="ui-datepicker__month">
                    {MONTH_NAMES[panelDate.month]} {panelDate.year}
                  </strong>
                )}

                {isLast ? (
                  <button
                    type="button"
                    className="ui-datepicker__nav-btn"
                    aria-label="Next month"
                    onClick={() => {
                      const next = shiftYearMonth(view.year, view.month, 1);
                      setView(clampYearMonth(next.year, next.month, minYear, maxYear));
                    }}
                  >
                    <Icon name="chevron_right" size={16} />
                  </button>
                ) : (
                  <span className="ui-datepicker__nav-spacer" />
                )}
              </div>

              <div
                className={`ui-datepicker__grid ${showCalendarWeek ? "ui-datepicker__grid--weeks" : ""}`.trim()}
                role="grid"
              >
                {showCalendarWeek ? (
                  <span className="ui-datepicker__weekday ui-datepicker__week-col">Wk</span>
                ) : null}
                {WEEKDAYS.map((w) => (
                  <span key={w} className="ui-datepicker__weekday" role="columnheader">
                    {w}
                  </span>
                ))}
                {weeks.map((week, wIdx) => (
                  <div key={`w-${wIdx}`} className="ui-datepicker__week-row" role="row">
                    {showCalendarWeek ? (
                      <span className="ui-datepicker__week-num">{week.weekNumber}</span>
                    ) : null}
                    {week.days.map((iso, dIdx) => {
                      if (!iso) return <span key={`empty-${wIdx}-${dIdx}`} />;
                      const dayNum = Number(iso.slice(8, 10));
                      const meta = getDateMeta(iso);
                      const dayDisabled =
                        isDateDisabled(iso, min, max, disabledDates) || Boolean(meta?.disabled);
                      const isStart = Boolean(activeStart && iso === activeStart);
                      const isEnd = Boolean(activeEnd && iso === activeEnd);
                      const inRange = Boolean(
                        activeStart && activeEnd && iso > activeStart && iso < activeEnd,
                      );
                      const isToday = iso === todayIso;
                      const isFocused = iso === tabStopIso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          data-iso={iso}
                          disabled={dayDisabled}
                          tabIndex={isFocused ? 0 : -1}
                          aria-pressed={isStart || isEnd}
                          aria-current={isToday ? "date" : undefined}
                          title={meta?.title}
                          style={meta?.style}
                          className={[
                            "ui-datepicker__day",
                            isStart || isEnd ? "ui-datepicker__day--selected" : "",
                            isStart ? "ui-datepicker__day--range-start" : "",
                            isEnd ? "ui-datepicker__day--range-end" : "",
                            inRange ? "ui-datepicker__day--in-range" : "",
                            isToday ? "ui-datepicker__day--today" : "",
                            meta?.className ?? "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          onMouseEnter={() => {
                            if (pendingStart !== null && !dayDisabled) {
                              setHoveredDate(iso);
                            }
                          }}
                          onKeyDown={(e) => handleDayKeyDown(e, iso)}
                          onClick={() => handleDaySelect(iso)}
                        >
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const fullPanel = (
    <>
      {renderPanelContent()}
      {footerContent ? <div className="ui-datepicker__footer">{footerContent}</div> : null}
    </>
  );

  if (inline) {
    return (
      <div
        ref={panelRef}
        className={`ui-datepicker__inline ui-daterange__inline ${disabled ? "ui-datepicker--disabled" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      >
        {fullPanel}
      </div>
    );
  }

  const hasValue = Boolean(value.start || value.end);
  const showClearBtn = allowClear && hasValue && !disabled && !readOnly;
  const sizeClass = size !== "md" ? `ui-datepicker--${size}` : "";
  const inputSizeClass = size !== "md" ? `ui-input--${size}` : "";

  const canTypeInput = allowInput && (!dateFormat || Boolean(parseInput));

  const handleInputFocus = (e: FocusEvent<HTMLInputElement>) => {
    if (canTypeInput && !readOnly) {
      setDraftInput(formattedDisplay);
    }
    onFocus?.(e);
  };

  const handleInputBlur = (e: FocusEvent<HTMLInputElement>) => {
    if (canTypeInput && draftInput !== null) {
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

  const showPopup =
    open && !disabled && !readOnly && typeof document !== "undefined" && Boolean(document.body);

  return (
    <div
      ref={rootRef}
      className={[
        "ui-datepicker",
        "ui-daterange",
        sizeClass,
        showClearBtn ? "ui-datepicker--has-clear" : "",
        !showButton ? "ui-datepicker--no-button" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      {...rest}
    >
      <input
        ref={setMergedInputRef}
        type="text"
        value={draftInput !== null ? draftInput : formattedDisplay}
        placeholder={placeholder ?? `YYYY-MM-DD${separator}YYYY-MM-DD`}
        disabled={disabled}
        readOnly={readOnly || !canTypeInput}
        aria-label={rest["aria-label"] ?? "Date range"}
        aria-invalid={invalid || undefined}
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        className={`ui-input ui-input--mono ui-datepicker__input ${inputSizeClass}`.trim()}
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
          if (!readOnly && canTypeInput) setDraftInput(e.target.value);
        }}
      />

      {showClearBtn ? (
        <button
          type="button"
          aria-label="Clear date range"
          className="ui-datepicker__clear"
          onClick={handleClear}
        >
          <Icon name="close" size={14} />
        </button>
      ) : null}

      {showButton ? (
        <button
          type="button"
          disabled={disabled || readOnly}
          aria-label="Open calendar"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          className="ui-datepicker__toggle"
          onClick={() => {
            if (disabled || readOnly) return;
            if (open) closePopup(false);
            else openPopup();
          }}
        >
          <Icon name="date_range" size={size === "xs" || size === "sm" ? 14 : 16} />
        </button>
      ) : null}

      {showPopup
        ? createPortal(
            <div
              ref={panelRef}
              id={popupId}
              role="dialog"
              aria-label="Choose date range"
              className="ui-datepicker__popup ui-daterange__popup"
              style={
                pos
                  ? { top: pos.top, left: pos.left }
                  : { top: -9999, left: -9999, visibility: "hidden" }
              }
              onMouseDown={(e) => e.stopPropagation()}
            >
              {fullPanel}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
