import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";

export type SchedulerView = "year" | "month" | "week" | "multiDay" | "day" | "agenda" | "timeline";

export interface SchedulerResource {
  id: string;
  label: string;
  color?: string;
}

export interface SchedulerEvent {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  allDay?: boolean;
  resourceId?: string;
  color?: string;
  description?: string;
}

export interface SchedulerRenderAttributes {
  className?: string;
  style?: CSSProperties;
}

export interface SchedulerProps extends HTMLAttributes<HTMLDivElement> {
  events: SchedulerEvent[];
  resources?: SchedulerResource[];
  views?: SchedulerView[];
  multiDayCount?: number;
  date?: Date;
  initialDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: SchedulerView;
  defaultView?: SchedulerView;
  onViewChange?: (view: SchedulerView) => void;
  startHour?: number;
  endHour?: number;
  maxEventsPerCell?: number;
  allowMove?: boolean;
  allowResize?: boolean;
  onEventMove?: (event: SchedulerEvent, nextStart: Date, nextEnd: Date) => void;
  onEventResize?: (event: SchedulerEvent, nextEnd: Date) => void;
  renderEvent?: (event: SchedulerEvent) => ReactNode;
  eventRender?: (event: SchedulerEvent) => SchedulerRenderAttributes | void;
  slotRender?: (date: Date, view: SchedulerView) => SchedulerRenderAttributes | void;
  onSelectEvent?: (event: SchedulerEvent) => void;
  onSelectDate?: (date: Date) => void;
  onSlotSelect?: (start: Date, end: Date) => void;
  onMoreSelect?: (date: Date, events: SchedulerEvent[]) => void;
  loadData?: (range: { start: Date; end: Date; view: SchedulerView }) => void | Promise<void>;
  showHeader?: boolean;
  showNavigationButtons?: boolean;
  showTodayButton?: boolean;
  showDateTitle?: boolean;
  todayText?: string;
  prevText?: string;
  nextText?: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function formatTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function contrastColor(color: string): string {
  const m = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return "var(--dx-on-brand)";
  let hex = m[1];
  if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "var(--dx-ink-primary)" : "var(--dx-on-brand)";
}

export function Scheduler({
  events,
  resources = [],
  views,
  multiDayCount = 3,
  date: controlledDate,
  initialDate,
  onDateChange,
  view: controlledView,
  defaultView = "month",
  onViewChange,
  startHour = 8,
  endHour = 20,
  maxEventsPerCell = 3,
  allowMove = false,
  allowResize = false,
  onEventMove,
  onEventResize,
  renderEvent,
  eventRender,
  slotRender,
  onSelectEvent,
  onSelectDate,
  onSlotSelect,
  onMoreSelect,
  loadData,
  showHeader = true,
  showNavigationButtons = true,
  showTodayButton = true,
  showDateTitle = true,
  todayText = "Today",
  prevText,
  nextText,
  className = "",
  style,
  ...rest
}: SchedulerProps) {
  const [internalCursor, setInternalCursor] = useState<Date>(
    () => controlledDate ?? initialDate ?? new Date(),
  );
  const [internalView, setInternalView] = useState<SchedulerView>(defaultView);
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  const [morePopover, setMorePopover] = useState<{
    key: string;
    date: Date;
    events: SchedulerEvent[];
  } | null>(null);
  const morePopoverRef = useRef<HTMLDivElement>(null);
  const moreCloseBtnRef = useRef<HTMLButtonElement>(null);
  const moreTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasMoreOpenRef = useRef(false);
  const pointerDragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      pointerDragCleanupRef.current?.();
    },
    [],
  );

  useEffect(() => {
    if (morePopover) {
      wasMoreOpenRef.current = true;
      moreCloseBtnRef.current?.focus();
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          setMorePopover(null);
        }
      };
      const onPointerDown = (e: PointerEvent) => {
        const target = e.target as Node | null;
        if (
          target &&
          !morePopoverRef.current?.contains(target) &&
          !moreTriggerRef.current?.contains(target)
        ) {
          setMorePopover(null);
        }
      };
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("pointerdown", onPointerDown);
      return () => {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("pointerdown", onPointerDown);
      };
    }
    if (wasMoreOpenRef.current) {
      wasMoreOpenRef.current = false;
      moreTriggerRef.current?.focus();
    }
  }, [morePopover]);

  const cursor = controlledDate ?? internalCursor;
  const activeView = controlledView ?? internalView;
  const todayKey = dateKey(new Date());

  const setCursor = (next: Date) => {
    if (controlledDate === undefined) setInternalCursor(next);
    onDateChange?.(next);
  };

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
    const start = new Date(
      cursor.getFullYear(),
      cursor.getMonth(),
      cursor.getDate() - cursor.getDay(),
    );
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      return d;
    });
  }, [cursor]);

  const multiDays = useMemo(() => {
    const count = Math.max(2, Math.min(7, multiDayCount));
    return Array.from({ length: count }, (_, idx) => {
      const d = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + idx);
      return d;
    });
  }, [cursor, multiDayCount]);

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
    if (activeView === "week" || activeView === "timeline") {
      return [weekDays[0], weekDays[weekDays.length - 1]] as const;
    }
    if (activeView === "multiDay") {
      return [multiDays[0], multiDays[multiDays.length - 1]] as const;
    }
    if (activeView === "agenda") {
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      return [start, end] as const;
    }
    const dayStart = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
    return [dayStart, dayStart] as const;
  }, [activeView, year, month, monthDays, weekDays, multiDays, cursor]);

  const rangeStartMs = rangeStart.getTime();
  const rangeEndMs = rangeEnd.getTime();
  useEffect(() => {
    if (!loadData) return;
    void loadData({ start: new Date(rangeStartMs), end: new Date(rangeEndMs), view: activeView });
  }, [rangeStartMs, rangeEndMs, activeView, loadData]);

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

  const agendaDays = useMemo(() => {
    if (activeView !== "agenda") return [];
    const entries = Array.from(eventsByDay.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, list]) => {
        const [y, m, d] = k.split("-").map(Number);
        const sorted = [...list].sort((a, b) => {
          if (a.allDay && !b.allDay) return -1;
          if (!a.allDay && b.allDay) return 1;
          return a.start.getTime() - b.start.getTime();
        });
        return { key: k, date: new Date(y, m - 1, d), events: sorted };
      });
    return entries;
  }, [activeView, eventsByDay]);

  const shiftCursor = (dir: -1 | 1) => {
    if (activeView === "year") {
      setCursor(new Date(year + dir, month, 1));
    } else if (activeView === "month" || activeView === "agenda") {
      setCursor(new Date(year, month + dir, 1));
    } else if (activeView === "week" || activeView === "timeline") {
      const next = new Date(cursor);
      next.setDate(cursor.getDate() + dir * 7);
      setCursor(next);
    } else if (activeView === "multiDay") {
      const next = new Date(cursor);
      next.setDate(cursor.getDate() + dir * Math.max(2, Math.min(7, multiDayCount)));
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
    if (activeView === "month" || activeView === "agenda") {
      return cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    }
    if (activeView === "week" || activeView === "timeline") {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${last.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
    }
    if (activeView === "multiDay") {
      const first = multiDays[0];
      const last = multiDays[multiDays.length - 1];
      return `${first.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${last.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
    }
    return cursor.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [activeView, year, cursor, weekDays, multiDays]);

  const moveEventToDate = (ev: SchedulerEvent, targetDate: Date, keepTime = false) => {
    const durationMs = ev.end ? Math.max(0, ev.end.getTime() - ev.start.getTime()) : 3600000;
    const nextStart = new Date(targetDate);
    if (keepTime) {
      nextStart.setHours(ev.start.getHours(), ev.start.getMinutes(), 0, 0);
    }
    const nextEnd = new Date(nextStart.getTime() + durationMs);
    onEventMove?.(ev, nextStart, nextEnd);
  };

  const handleDropOnTarget = (targetDate: Date, keepTime = false) => {
    if (!allowMove || !draggedEventId) return;
    const ev = events.find((e) => e.id === draggedEventId);
    setDraggedEventId(null);
    if (!ev) return;
    moveEventToDate(ev, targetDate, keepTime);
  };

  const startEventPointerDrag = (e: ReactPointerEvent<HTMLDivElement>, ev: SchedulerEvent) => {
    if (!allowMove || e.button !== 0 || e.pointerType === "mouse") return;
    pointerDragCleanupRef.current?.();
    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    const onMove = (moveEv: PointerEvent) => {
      if (Math.hypot(moveEv.clientX - startX, moveEv.clientY - startY) > 4) {
        moved = true;
      }
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      if (pointerDragCleanupRef.current === cleanup) {
        pointerDragCleanupRef.current = null;
      }
    };
    const onUp = (upEv: PointerEvent) => {
      cleanup();
      if (!moved) return;
      const el = document.elementFromPoint(upEv.clientX, upEv.clientY);
      const dropEl = el?.closest("[data-drop-date]");
      const dropIso = dropEl?.getAttribute("data-drop-date");
      if (!dropIso) return;
      const parsed = new Date(dropIso);
      if (Number.isNaN(parsed.getTime())) return;
      const keepTime = dropEl?.getAttribute("data-drop-keep-time") === "true";
      moveEventToDate(ev, parsed, keepTime);
    };
    const onCancel = () => {
      cleanup();
    };
    pointerDragCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const handleResizeEvent = (ev: SchedulerEvent, deltaHours: number) => {
    if (!allowResize) return;
    const currentEnd = ev.end ?? new Date(ev.start.getTime() + 3600000);
    const nextEnd = new Date(
      Math.max(ev.start.getTime() + 1800000, currentEnd.getTime() + deltaHours * 3600000),
    );
    onEventResize?.(ev, nextEnd);
  };

  const triggerSlotClick = (start: Date, durationMinutes = 60) => {
    onSelectDate?.(start);
    if (onSlotSelect) {
      const end = new Date(start.getTime() + durationMinutes * 60000);
      onSlotSelect(start, end);
    }
  };

  const renderEventButton = (ev: SchedulerEvent, showResizeHandle = false) => {
    const customAttrs = eventRender?.(ev);
    const baseStyle: CSSProperties = ev.color
      ? { background: ev.color, color: contrastColor(ev.color) }
      : {};
    const mergedStyle: CSSProperties | undefined =
      ev.color || customAttrs?.style ? { ...baseStyle, ...customAttrs?.style } : undefined;

    return (
      <div
        key={ev.id}
        draggable={allowMove}
        onDragStart={
          allowMove
            ? (e) => {
                e.stopPropagation();
                setDraggedEventId(ev.id);
                e.dataTransfer?.setData("text/plain", ev.id);
              }
            : undefined
        }
        onDragEnd={allowMove ? () => setDraggedEventId(null) : undefined}
        onPointerDown={allowMove ? (e) => startEventPointerDrag(e, ev) : undefined}
        className={`dx-scheduler__event-wrap ${ev.allDay ? "dx-scheduler__event-wrap--allday" : ""} ${
          allowMove ? "dx-scheduler__event-wrap--draggable" : ""
        }`.trim()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectEvent?.(ev);
          }}
          onKeyDown={
            allowMove
              ? (e) => {
                  if (!e.altKey) return;
                  let deltaMs = 0;
                  if (e.key === "ArrowLeft") deltaMs = -86_400_000;
                  else if (e.key === "ArrowRight") deltaMs = 86_400_000;
                  else if (e.key === "ArrowUp") deltaMs = -3_600_000;
                  else if (e.key === "ArrowDown") deltaMs = 3_600_000;
                  if (deltaMs === 0) return;
                  e.preventDefault();
                  e.stopPropagation();
                  moveEventToDate(ev, new Date(ev.start.getTime() + deltaMs), false);
                }
              : undefined
          }
          className={`dx-scheduler__event ${customAttrs?.className ?? ""}`.trim()}
          style={mergedStyle}
        >
          {renderEvent ? renderEvent(ev) : ev.title}
        </button>
        {allowResize && showResizeHandle && !ev.allDay ? (
          <button
            type="button"
            className="dx-scheduler__resize-handle"
            aria-label={`Extend ${ev.title} by 1 hour`}
            title="Click to extend by 1 hour"
            onClick={(e) => {
              e.stopPropagation();
              handleResizeEvent(ev, 1);
            }}
          />
        ) : null}
      </div>
    );
  };

  const renderTimeGrid = (cols: Date[]) => {
    const hasSlotHandler = Boolean(onSelectDate || onSlotSelect);
    const gridColsStyle: CSSProperties = {
      gridTemplateColumns: `60px repeat(${cols.length}, minmax(0, 1fr))`,
    };
    return (
      <div
        className={`dx-scheduler__timegrid ${
          cols.length === 1 ? "dx-scheduler__timegrid--day" : ""
        }`.trim()}
      >
        <div className="dx-scheduler__timegrid-head" style={gridColsStyle}>
          <div className="dx-scheduler__time-gutter" />
          {cols.map((day) => {
            const k = dateKey(day);
            const isToday = k === todayKey;
            return (
              <div
                key={k}
                className={`dx-scheduler__timegrid-colhead ${
                  isToday ? "dx-scheduler__timegrid-colhead--today" : ""
                }`.trim()}
              >
                <span>{WEEKDAYS[day.getDay()]}</span>
                <strong>{day.getDate()}</strong>
              </div>
            );
          })}
        </div>

        {/* All-day strip */}
        <div className="dx-scheduler__timegrid-row dx-scheduler__allday-row" style={gridColsStyle}>
          <div className="dx-scheduler__time-label">All day</div>
          {cols.map((day) => {
            const k = dateKey(day);
            const allDayEvents = (eventsByDay.get(k) ?? []).filter((ev) => ev.allDay);
            return (
              <div
                key={`allday-${k}`}
                data-drop-date={allowMove ? day.toISOString() : undefined}
                data-drop-keep-time={allowMove ? "true" : undefined}
                className="dx-scheduler__slot dx-scheduler__slot--allday"
                onDragOver={allowMove ? (e) => e.preventDefault() : undefined}
                onDrop={allowMove ? () => handleDropOnTarget(day, true) : undefined}
              >
                {allDayEvents.map((ev) => renderEventButton(ev, false))}
              </div>
            );
          })}
        </div>

        <div className="dx-scheduler__timegrid-body">
          {hours.map((hour) => (
            <div key={hour} className="dx-scheduler__timegrid-row" style={gridColsStyle}>
              <div className="dx-scheduler__time-label">{formatHour(hour)}</div>
              {cols.map((day) => {
                const k = dateKey(day);
                const slotDate = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0);
                const lastHour = hours[hours.length - 1];
                const slotEvents = (eventsByDay.get(k) ?? []).filter((ev) => {
                  if (ev.allDay) return false;
                  if (ev.start.toDateString() !== day.toDateString()) return false;
                  return (
                    ev.start.getHours() === hour ||
                    (hour === hours[0] && ev.start.getHours() < hours[0]) ||
                    (hour === lastHour && ev.start.getHours() > lastHour)
                  );
                });
                const slotAttrs = slotRender?.(slotDate, activeView);
                return (
                  <div
                    key={`${k}-${hour}`}
                    data-drop-date={allowMove ? slotDate.toISOString() : undefined}
                    data-drop-keep-time={allowMove ? "false" : undefined}
                    onDragOver={allowMove ? (e) => e.preventDefault() : undefined}
                    onDrop={allowMove ? () => handleDropOnTarget(slotDate, false) : undefined}
                    className={`dx-scheduler__slot ${
                      hasSlotHandler ? "dx-scheduler__cell--clickable" : ""
                    } ${slotAttrs?.className ?? ""}`.trim()}
                    style={slotAttrs?.style}
                  >
                    {hasSlotHandler ? (
                      <button
                        type="button"
                        className="dx-scheduler__slot-trigger"
                        aria-label={`${day.toLocaleDateString()} ${formatHour(hour)}`}
                        onClick={() => triggerSlotClick(slotDate, 60)}
                      />
                    ) : null}
                    {slotEvents.map((ev) => renderEventButton(ev, true))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={`dx-scheduler ${className}`.trim()} style={style} {...rest}>
      {showHeader ? (
        <div className="dx-scheduler__header">
          <div className="dx-scheduler__nav">
            {showNavigationButtons ? (
              <Button
                size="sm"
                onClick={() => shiftCursor(-1)}
                aria-label={prevText ?? `Previous ${activeView}`}
              >
                <Icon name="chevron_left" size={14} />
                {prevText ? <span>{prevText}</span> : null}
              </Button>
            ) : null}
            {showTodayButton ? (
              <Button size="sm" onClick={() => setCursor(new Date())}>
                {todayText}
              </Button>
            ) : null}
            {showNavigationButtons ? (
              <Button
                size="sm"
                onClick={() => shiftCursor(1)}
                aria-label={nextText ?? `Next ${activeView}`}
              >
                {nextText ? <span>{nextText}</span> : null}
                <Icon name="chevron_right" size={14} />
              </Button>
            ) : null}
          </div>
          {showDateTitle ? <strong className="dx-scheduler__month">{titleLabel}</strong> : null}
          <div className="dx-scheduler__views" role="group" aria-label="Calendar view">
            {(
              views ??
              (resources.length > 0
                ? (["year", "month", "week", "multiDay", "day", "agenda", "timeline"] as SchedulerView[])
                : (["year", "month", "week", "multiDay", "day", "agenda"] as SchedulerView[]))
            ).map((v) => (
              <Button
                key={v}
                size="sm"
                variant={activeView === v ? "filled" : "outlined"}
                severity={activeView === v ? "primary" : "base"}
                onClick={() => setView(v)}
                aria-pressed={activeView === v}
              >
                {v === "multiDay" ? `${Math.max(2, Math.min(7, multiDayCount))}-Day` : v[0].toUpperCase() + v.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      {activeView === "year" ? (
        <div className="dx-scheduler__year">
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
              <section
                key={monthIndex}
                className="dx-scheduler__year-month"
                aria-label={`${label} ${year}`}
              >
                <div className="dx-scheduler__year-month-head">
                  <button
                    type="button"
                    className="dx-scheduler__year-month-title"
                    onClick={() => {
                      setCursor(new Date(year, monthIndex, 1));
                      setView("month");
                    }}
                  >
                    {label}
                  </button>
                  {monthEventCount > 0 && (
                    <span
                      className="dx-scheduler__year-month-count"
                      aria-label={`${monthEventCount} ${monthEventCount === 1 ? "event" : "events"}`}
                    >
                      {monthEventCount}
                    </span>
                  )}
                </div>

                <div className="dx-scheduler__year-weekdays">
                  {WEEKDAYS.map((wd) => (
                    <div key={wd} className="dx-scheduler__year-weekday" title={wd}>
                      {wd[0]}
                    </div>
                  ))}
                </div>

                <div className="dx-scheduler__year-days">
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
                          if (onSelectDate || onSlotSelect) {
                            triggerSlotClick(day, 1440);
                          } else {
                            setCursor(day);
                            setView("day");
                          }
                        }}
                        className={`dx-scheduler__year-day ${
                          !inMonth
                            ? "dx-scheduler__year-day--outside"
                            : isToday
                              ? "dx-scheduler__year-day--today"
                              : dayEvents.length > 0
                                ? "dx-scheduler__year-day--has-events"
                                : ""
                        }`.trim()}
                      >
                        <span>{day.getDate()}</span>
                        {dayEvents.length > 0 && (
                          <span
                            className="dx-scheduler__year-dot"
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
          <div className="dx-scheduler__weekdays">
            {WEEKDAYS.map((day) => (
              <div key={day} className="dx-scheduler__weekday">
                {day}
              </div>
            ))}
          </div>

          <div className="dx-scheduler__grid">
            {monthDays.map((day) => {
              const k = dateKey(day);
              const inMonth = day.getMonth() === month;
              const isToday = k === todayKey;
              const dayEvents = eventsByDay.get(k) ?? [];
              const visibleEvents = dayEvents.slice(0, maxEventsPerCell);
              const overflowCount = Math.max(0, dayEvents.length - maxEventsPerCell);
              const hasSlotHandler = Boolean(onSelectDate || onSlotSelect);
              const slotAttrs = slotRender?.(day, "month");

              const dayClass = `dx-scheduler__day ${
                isToday
                  ? "dx-scheduler__day--today"
                  : inMonth
                    ? ""
                    : "dx-scheduler__day--outside"
              }`.trim();

              return (
                <div
                  key={k}
                  data-drop-date={allowMove ? day.toISOString() : undefined}
                  data-drop-keep-time={allowMove ? "true" : undefined}
                  onDragOver={allowMove ? (e) => e.preventDefault() : undefined}
                  onDrop={allowMove ? () => handleDropOnTarget(day, true) : undefined}
                  onClick={
                    hasSlotHandler
                      ? (e) => {
                          if (e.target === e.currentTarget) triggerSlotClick(day, 1440);
                        }
                      : undefined
                  }
                  className={`dx-scheduler__cell ${inMonth ? "" : "dx-scheduler__cell--outside"} ${
                    hasSlotHandler ? "dx-scheduler__cell--clickable" : ""
                  } ${slotAttrs?.className ?? ""}`.trim()}
                  style={slotAttrs?.style}
                >
                  {hasSlotHandler ? (
                    <button
                      type="button"
                      aria-label={day.toLocaleDateString()}
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerSlotClick(day, 1440);
                      }}
                      className={`${dayClass} dx-scheduler__day--button`}
                    >
                      {day.getDate()}
                    </button>
                  ) : (
                    <span className={dayClass}>{day.getDate()}</span>
                  )}
                  {visibleEvents.map((ev) => renderEventButton(ev, false))}
                  {overflowCount > 0 ? (
                    <button
                      type="button"
                      className="dx-scheduler__more-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        moreTriggerRef.current = e.currentTarget;
                        onMoreSelect?.(day, dayEvents);
                        setMorePopover((prev) =>
                          prev?.key === k ? null : { key: k, date: day, events: dayEvents },
                        );
                      }}
                    >
                      +{overflowCount} more
                    </button>
                  ) : null}
                  {morePopover?.key === k ? (
                    <div
                      ref={morePopoverRef}
                      className="dx-scheduler__more-popover"
                      role="dialog"
                      aria-label={`Events on ${day.toLocaleDateString()}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="dx-scheduler__more-header">
                        <strong>
                          {day.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </strong>
                        <button
                          ref={moreCloseBtnRef}
                          type="button"
                          className="dx-scheduler__more-close"
                          aria-label="Close"
                          onClick={() => setMorePopover(null)}
                        >
                          <Icon name="close" size={14} />
                        </button>
                      </div>
                      <div className="dx-scheduler__more-list">
                        {dayEvents.map((ev) => renderEventButton(ev, false))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </>
      ) : activeView === "week" ? (
        renderTimeGrid(weekDays)
      ) : activeView === "multiDay" ? (
        renderTimeGrid(multiDays)
      ) : activeView === "day" ? (
        renderTimeGrid([cursor])
      ) : activeView === "timeline" ? (
        <div className="dx-scheduler__timeline" role="grid" aria-label="Resource timeline">
          <div className="dx-scheduler__timeline-head">
            <div className="dx-scheduler__timeline-res-head">Resource</div>
            {weekDays.map((day) => {
              const k = dateKey(day);
              const isToday = k === todayKey;
              return (
                <div
                  key={k}
                  className={`dx-scheduler__timegrid-colhead ${
                    isToday ? "dx-scheduler__timegrid-colhead--today" : ""
                  }`.trim()}
                >
                  <span>{WEEKDAYS[day.getDay()]}</span>
                  <strong>{day.getDate()}</strong>
                </div>
              );
            })}
          </div>
          <div className="dx-scheduler__timeline-body">
            {(resources.length > 0 ? resources : [{ id: "__default__", label: "All Events" }]).map(
              (res) => (
                <div key={res.id} className="dx-scheduler__timeline-row" role="row">
                  <div className="dx-scheduler__timeline-res-cell" role="rowheader">
                    {res.color ? (
                      <span
                        className="dx-scheduler__agenda-dot"
                        style={{ background: res.color }}
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{res.label}</span>
                  </div>
                  {weekDays.map((day) => {
                    const k = dateKey(day);
                    const hasSlotHandler = Boolean(onSelectDate || onSlotSelect);
                    const cellEvents = (eventsByDay.get(k) ?? []).filter((ev) =>
                      resources.length > 0 ? ev.resourceId === res.id : true,
                    );
                    return (
                      <div
                        key={`${res.id}-${k}`}
                        data-drop-date={allowMove ? day.toISOString() : undefined}
                        data-drop-keep-time={allowMove ? "true" : undefined}
                        className={`dx-scheduler__slot ${
                          hasSlotHandler ? "dx-scheduler__cell--clickable" : ""
                        }`.trim()}
                        onDragOver={allowMove ? (e) => e.preventDefault() : undefined}
                        onDrop={allowMove ? () => handleDropOnTarget(day, true) : undefined}
                      >
                        {hasSlotHandler ? (
                          <button
                            type="button"
                            className="dx-scheduler__slot-trigger"
                            aria-label={`${res.label} ${day.toLocaleDateString()}`}
                            onClick={() => triggerSlotClick(day, 60)}
                          />
                        ) : null}
                        {cellEvents.map((ev) => renderEventButton(ev, false))}
                      </div>
                    );
                  })}
                </div>
              ),
            )}
          </div>
        </div>
      ) : (
        <div className="dx-scheduler__agenda" role="list" aria-label="Agenda">
          {agendaDays.length === 0 ? (
            <div className="dx-scheduler__agenda-empty">No events scheduled in this period.</div>
          ) : (
            agendaDays.map((group) => (
              <div key={group.key} className="dx-scheduler__agenda-day" role="listitem">
                <div className="dx-scheduler__agenda-date">
                  <strong>
                    {group.date.toLocaleDateString(undefined, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </strong>
                </div>
                <div className="dx-scheduler__agenda-events">
                  {group.events.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      className="dx-scheduler__agenda-item"
                      onClick={() => onSelectEvent?.(ev)}
                    >
                      <span
                        className="dx-scheduler__agenda-dot"
                        style={ev.color ? { background: ev.color } : undefined}
                        aria-hidden="true"
                      />
                      <span className="dx-scheduler__agenda-time">
                        {ev.allDay
                          ? "All day"
                          : ev.end
                            ? `${formatTime(ev.start)} – ${formatTime(ev.end)}`
                            : formatTime(ev.start)}
                      </span>
                      <span className="dx-scheduler__agenda-title">
                        {renderEvent ? renderEvent(ev) : ev.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
