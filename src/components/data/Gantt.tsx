import { useMemo, type HTMLAttributes } from "react";
import { EmptyState } from "../feedback/EmptyState.js";

export interface GanttTask {
  id: string;
  title: string;
  start: Date;
  end: Date;
  progress?: number;
  color?: string;
  group?: string;
}

export interface GanttProps extends HTMLAttributes<HTMLDivElement> {
  tasks: GanttTask[];
  onTaskClick?: (task: GanttTask) => void;
  emptyLabel?: string;
}

const DAY_MS = 86_400_000;

function formatShortDate(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function Gantt({
  tasks,
  onTaskClick,
  emptyLabel = "No scheduled tasks",
  className = "",
  style,
  ...rest
}: GanttProps) {
  const { minMs, totalMs, ticks } = useMemo(() => {
    if (tasks.length === 0) {
      return { minMs: 0, totalMs: DAY_MS, ticks: [] as Date[] };
    }
    let min = Infinity;
    let max = -Infinity;
    for (const t of tasks) {
      const s = t.start.getTime();
      const e = Math.max(s + DAY_MS, t.end.getTime());
      if (s < min) min = s;
      if (e > max) max = e;
    }
    const span = Math.max(DAY_MS, max - min);
    const tickCount = 6;
    const generatedTicks = Array.from({ length: tickCount }, (_, i) => {
      const ratio = i / (tickCount - 1);
      return new Date(min + ratio * span);
    });
    return { minMs: min, totalMs: span, ticks: generatedTicks };
  }, [tasks]);

  if (tasks.length === 0) {
    return <EmptyState title={emptyLabel} className={className} style={style} />;
  }

  return (
    <div className={`ui-gantt ${className}`.trim()} style={style} {...rest}>
      <div className="ui-gantt__header">
        <div className="ui-gantt__label-col">Task</div>
        <div className="ui-gantt__timeline-head">
          {ticks.map((d, idx) => (
            <span key={idx} className="ui-gantt__tick">
              {formatShortDate(d)}
            </span>
          ))}
        </div>
      </div>

      <div className="ui-gantt__body">
        {tasks.map((task) => {
          const startMs = task.start.getTime();
          const endMs = Math.max(startMs + DAY_MS * 0.5, task.end.getTime());
          const leftPct = Math.max(0, Math.min(100, ((startMs - minMs) / totalMs) * 100));
          const widthPct = Math.max(2, Math.min(100 - leftPct, ((endMs - startMs) / totalMs) * 100));
          const progress = Math.max(0, Math.min(100, task.progress ?? 0));

          return (
            <div key={task.id} className="ui-gantt__row">
              <div className="ui-gantt__label-col">
                <span className="ui-gantt__task-title">{task.title}</span>
                {task.group ? <span className="ui-gantt__task-group">{task.group}</span> : null}
              </div>
              <div className="ui-gantt__track">
                <button
                  type="button"
                  onClick={() => onTaskClick?.(task)}
                  title={`${task.title}: ${formatShortDate(task.start)} – ${formatShortDate(task.end)} (${progress}%)`}
                  className="ui-gantt__bar"
                  style={{
                    insetInlineStart: `${leftPct}%`,
                    width: `${widthPct}%`,
                    ...(task.color ? { background: task.color } : undefined),
                  }}
                >
                  {progress > 0 ? (
                    <span
                      className="ui-gantt__progress"
                      style={{ width: `${progress}%` }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="ui-gantt__bar-label">{task.title}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
