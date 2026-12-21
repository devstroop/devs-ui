import { useMemo, useState, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";

export type SchedulerView = "year" | "month" | "week" | "day";

export interface SchedulerEvent {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  color?: string;
}

export interface SchedulerProps extends HTMLAttributes<HTMLDivElement> {
  events: SchedulerEvent[];
  initialDate?: Date;
  view?: SchedulerView;
  defaultView?: SchedulerView;
  onViewChange?: (view: SchedulerView) => void;
  startHour?: number;
  endHour?: number;
  renderEvent?: (event: SchedulerEvent) => ReactNode;
  onSelectEvent?: (event: SchedulerEvent) => void;
  onSelectDate?: (date: Date) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function contrastColor(color: string): string {
  const m = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return "var(--ui-on-brand)";
  let hex = m[1];
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "var(--ui-ink-primary)" : "var(--ui-on-brand)";
}

export function Scheduler({
  events,
  initialDate,
  view: controlledView,
  defaultView = "month",
  onViewChange,
  startHour = 8,
  endHour = 20,
  renderEvent,
  onSelectEvent,
  onSelectDate,
  className = "",
  style,
  ...rest
}: SchedulerProps) {
  const [cursor, setCursor] = useState<Date>(() => initialDate ?? new Date());
  const [internalView, setInternalView] = useState<SchedulerView>(defaultView);
  const activeView = controlledView ?? internalView;
  const todayKey = dateKey(new Date());

  const setView = (next: SchedulerView) => {
    if (controlledView === undefined) setInternalView(next);
    onViewChange?.(next);
  };

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const monthDays = useMemo(() => {
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = firstOfMonth.getDay();
    const startDate = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return d;
    });
  }, [year, month]);

  const weekDays = useMemo(() => {
    const start = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - cursor.getDay());
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return d;
    });
  }, [cursor]);

  const hours = useMemo(() => {
    const safeStart = Math.max(0, Math.min(23, startHour));
    const safeEnd = Math.max(safeStart, Math.min(23, endHour));
    return Array.from({ length: safeEnd - safeStart + 1 }, (_, i) => safeStart + i);
  }, [startHour, endHour]);

  const yearMonths = useMemo(() => {
    return Array.from({ length: 12 }, (_, m) => {
      const firstOfMonth = new Date(year, m, 1);
      const startOffset = firstOfMonth.getDay();
      const startDate = new Date(year, m, 1 - startOffset);
      const days = Array.from({ length: 42 }, (_, idx) => {
        const d = new Date(startDate);
        d.setDate(startDate.getDate() + idx);
        return d;
      });
      const label = firstOfMonth.toLocaleDateString(undefined, { month: "long" });
      return { monthIndex: m, label, days };
    });
  }, [year]);

  const [rangeStart, rangeEnd] = useMemo(() => {
    if (activeView === "year") {
      return [new Date(year, 0, 1), new Date(year, 11, 31)] as const;
    }
    if (activeView === "month") {
      return [monthDays[0], monthDays[monthDays.length - 1]] as const;
    }
    if (activeView === "week") {
      return [weekDays[0], weekDays[weekDays.length - 1]] as const;
    }
    const dayStart = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
    return [dayStart, dayStart] as const;
  }, [activeView, year, monthDays, weekDays, cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, SchedulerEvent[]>();
    const addToDay = (key: string, ev: SchedulerEvent) => {
      const list = map.get(key);
      if (list) list.push(ev);
      else map.set(key, [ev]);
    };
    for (const ev of events) {
      const startDay = new Date(ev.start.getFullYear(), ev.start.getMonth(), ev.start.getDate());
      const endDay = ev.end
        ? new Date(ev.end.getFullYear(), ev.end.getMonth(), ev.end.getDate())
        : startDay;
      if (endDay < startDay) {
        if (startDay >= rangeStart && startDay <= rangeEnd) {
          addToDay(dateKey(startDay), ev);
        }
        continue;
      }
      const effStart = startDay > rangeStart ? startDay : rangeStart;
      const effEnd = endDay < rangeEnd ? endDay : rangeEnd;
      if (effEnd < effStart) continue;
      const cur = new Date(effStart);
      while (cur <= effEnd) {
        addToDay(dateKey(cur), ev);
        cur.setDate(cur.getDate() + 1);
      }
    }
    return map;
  }, [events, rangeStart, rangeEnd]);

  const shiftCursor = (dir: -1 | 1) => {
    if (activeView === "year") {
      setCursor(new Date(year + dir, month, 1));
    } else if (activeView === "month") {
      setCursor(new Date(year, month + dir, 1));
    } else if (activeView === "week") {
      const next = new Date(cursor);
      next.setDate(cursor.getDate() + dir * 7);
      setCursor(next);
    } else {
      const next = new Date(cursor);
      next.setDate(cursor.getDate() + dir);
      setCursor(next);
    }
  };

  const titleLabel = useMemo(() => {
    if (activeView === "year") {
      return String(year);
    }
    if (activeView === "month") {
      return cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    }
    if (activeView === "week") {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${last.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
    }
    return cursor.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [activeView, year, cursor, weekDays]);

  const renderEventButton = (ev: SchedulerEvent) => (
    <button
      key={ev.id}
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSelectEvent?.(ev);
      }}
      className="ui-scheduler__event"
      style={
        ev.color ? { background: ev.color, color: contrastColor(ev.color) } : undefined
      }
    >
      {renderEvent ? renderEvent(ev) : ev.title}
    </button>
  );

  const renderTimeGrid = (cols: Date[]) => (
    <div className={`ui-scheduler__timegrid ${cols.length === 1 ? "ui-scheduler__timegrid--day" : ""}`.trim()}>
      <div className="ui-scheduler__timegrid-head">
        <div className="ui-scheduler__time-gutter" />
        {cols.map((day) => {
          const k = dateKey(day);
          const isToday = k === todayKey;
          return (
            <div
              key={k}
              className={`ui-scheduler__timegrid-colhead ${isToday ? "ui-scheduler__timegrid-colhead--today" : ""}`.trim()}
            >
              <span>{WEEKDAYS[day.getDay()]}</span>
              <strong>{day.getDate()}</strong>
            </div>
          );
        })}
      </div>
      <div className="ui-scheduler__timegrid-body">
        {hours.map((hour) => (
          <div key={hour} className="ui-scheduler__timegrid-row">
            <div className="ui-scheduler__time-label">{formatHour(hour)}</div>
            {cols.map((day) => {
              const k = dateKey(day);
              const slotDate = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0);
              const lastHour = hours[hours.length - 1];
              const slotEvents = (eventsByDay.get(k) ?? []).filter((ev) => {
                if (ev.start.toDateString() !== day.toDateString()) return false;
                return (
                  ev.start.getHours() === hour ||
                  (hour === hours[0] && ev.start.getHours() < hours[0]) ||
                  (hour === lastHour && ev.start.getHours() > lastHour)
                );
              });
              return (
                <div
                  key={`${k}-${hour}`}
                  className={`ui-scheduler__slot ${onSelectDate ? "ui-scheduler__cell--clickable" : ""}`.trim()}
                >
                  {onSelectDate ? (
                    <button
                      type="button"
                      className="ui-scheduler__slot-trigger"
                      aria-label={`${day.toLocaleDateString()} ${formatHour(hour)}`}
                      onClick={() => onSelectDate(slotDate)}
                    />
                  ) : null}
                  {slotEvents.map(renderEventButton)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className={`ui-scheduler ${className}`.trim()} style={style} {...rest}>
      <div className="ui-scheduler__header">
        <div className="ui-scheduler__nav">
          <Button
            size="sm"
            onClick={() => shiftCursor(-1)}
            aria-label={`Previous ${activeView}`}
          >
            <Icon name="chevron_left" size={14} />
          </Button>
          <Button size="sm" onClick={() => setCursor(new Date())}>
            Today
          </Button>
          <Button
            size="sm"
            onClick={() => shiftCursor(1)}
            aria-label={`Next ${activeView}`}
          >
            <Icon name="chevron_right" size={14} />
          </Button>
        </div>
        <strong className="ui-scheduler__month">{titleLabel}</strong>
        <div className="ui-scheduler__views" role="group" aria-label="Calendar view">
          {(["year", "month", "week", "day"] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={activeView === v ? "filled" : "outlined"}
              severity={activeView === v ? "primary" : "base"}
              onClick={() => setView(v)}
              aria-pressed={activeView === v}
            >
              {v[0].toUpperCase() + v.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {activeView === "year" ? (
        <div className="ui-scheduler__year">
          {yearMonths.map(({ monthIndex, label, days }) => {
            const monthEventIds = new Set<string>();
            for (const day of days) {
              if (day.getMonth() !== monthIndex) continue;
              for (const ev of eventsByDay.get(dateKey(day)) ?? []) {
                monthEventIds.add(ev.id);
              }
            }
            const monthEventCount = monthEventIds.size;

            return (
              <section key={monthIndex} className="ui-scheduler__year-month" aria-label={`${label} ${year}`}>
                <div className="ui-scheduler__year-month-head">
                  <button
                    type="button"
                    className="ui-scheduler__year-month-title"
                    onClick={() => {
                      setCursor(new Date(year, monthIndex, 1));
                      setView("month");
                    }}
                  >
                    {label}
                  </button>
                  {monthEventCount > 0 && (
                    <span
                      className="ui-scheduler__year-month-count"
                      aria-label={`${monthEventCount} ${monthEventCount === 1 ? "event" : "events"}`}
                    >
                      {monthEventCount}
                    </span>
                  )}
                </div>

                <div className="ui-scheduler__year-weekdays">
                  {WEEKDAYS.map((wd) => (
                    <div key={wd} className="ui-scheduler__year-weekday" title={wd}>
                      {wd[0]}
                    </div>
                  ))}
                </div>

                <div className="ui-scheduler__year-days">
                  {days.map((day) => {
                    const k = dateKey(day);
                    const inMonth = day.getMonth() === monthIndex;
                    const isToday = inMonth && k === todayKey;
                    const dayEvents = inMonth ? (eventsByDay.get(k) ?? []) : [];
                    const firstEvent = dayEvents[0];

                    return (
                      <button
                        key={k}
                        type="button"
                        disabled={!inMonth}
                        title={
                          dayEvents.length > 0
                            ? `${day.toLocaleDateString()}: ${dayEvents.map((e) => e.title).join(", ")}`
                            : undefined
                        }
                        aria-label={
                          inMonth
                            ? dayEvents.length > 0
                              ? `${day.toLocaleDateString()}, ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`
                              : day.toLocaleDateString()
                            : undefined
                        }
                        onClick={() => {
                          if (!inMonth) return;
                          if (onSelectDate) {
                            onSelectDate(day);
                          } else {
                            setCursor(day);
                            setView("day");
                          }
                        }}
                        className={`ui-scheduler__year-day ${
                          !inMonth
                            ? "ui-scheduler__year-day--outside"
                            : isToday
                              ? "ui-scheduler__year-day--today"
                              : dayEvents.length > 0
                                ? "ui-scheduler__year-day--has-events"
                                : ""
                        }`.trim()}
                      >
                        <span>{day.getDate()}</span>
                        {dayEvents.length > 0 && (
                          <span
                            className="ui-scheduler__year-dot"
                            style={firstEvent?.color ? { background: firstEvent.color } : undefined}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : activeView === "month" ? (
        <>
          <div className="ui-scheduler__weekdays">
            {WEEKDAYS.map((day) => (
              <div key={day} className="ui-scheduler__weekday">
                {day}
              </div>
            ))}
          </div>

          <div className="ui-scheduler__grid">
            {monthDays.map((day) => {
              const k = dateKey(day);
              const inMonth = day.getMonth() === month;
              const isToday = k === todayKey;
              const dayEvents = eventsByDay.get(k) ?? [];

              const dayClass = `ui-scheduler__day ${
                isToday
                  ? "ui-scheduler__day--today"
                  : inMonth
                    ? ""
                    : "ui-scheduler__day--outside"
              }`.trim();

              return (
                <div
                  key={k}
                  onClick={
                    onSelectDate
                      ? (e) => {
                          if (e.target === e.currentTarget) onSelectDate(day);
                        }
                      : undefined
                  }
                  className={`ui-scheduler__cell ${inMonth ? "" : "ui-scheduler__cell--outside"} ${
                    onSelectDate ? "ui-scheduler__cell--clickable" : ""
                  }`.trim()}
                >
                  {onSelectDate ? (
                    <button
                      type="button"
                      aria-label={day.toLocaleDateString()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDate(day);
                      }}
                      className={`${dayClass} ui-scheduler__day--button`}
                    >
                      {day.getDate()}
                    </button>
                  ) : (
                    <span className={dayClass}>{day.getDate()}</span>
                  )}
                  {dayEvents.map(renderEventButton)}
                </div>
              );
            })}
          </div>
        </>
      ) : activeView === "week" ? (
        renderTimeGrid(weekDays)
      ) : (
        renderTimeGrid([cursor])
      )}
    </div>
  );
}
