import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { EmptyState } from "../feedback/EmptyState.js";
import { Icon } from "../fundamentals/Icon.js";

export type GanttZoomLevel = "day" | "week" | "month" | "quarter" | "year";
export type GanttDependencyType = "FS" | "SS" | "FF" | "SF";

export interface GanttTask {
  id: string;
  title: string;
  start: Date;
  end: Date;
  progress?: number;
  color?: string;
  group?: string;
  parentId?: string;
  baselineStart?: Date;
  baselineEnd?: Date;
  milestone?: boolean;
  assignee?: string;
  data?: Record<string, unknown>;
}

export interface GanttDependency {
  id?: string;
  from: string;
  to: string;
  type?: GanttDependencyType;
}

export interface GanttMarker {
  date: Date;
  label?: string;
  color?: string;
}

export interface GanttColumn {
  id: string;
  title: string;
  width?: number;
  render?: (task: GanttTask, meta: { depth: number; isSummary: boolean }) => ReactNode;
}

export interface GanttProps extends HTMLAttributes<HTMLDivElement> {
  tasks: GanttTask[];
  dependencies?: GanttDependency[];
  markers?: GanttMarker[];
  columns?: GanttColumn[];
  zoomLevel?: GanttZoomLevel;
  defaultZoomLevel?: GanttZoomLevel;
  onZoomLevelChange?: (zoom: GanttZoomLevel) => void;
  showToolbar?: boolean;
  showTodayLine?: boolean;
  todayDate?: Date;
  showWeekends?: boolean;
  showBaselines?: boolean;
  showCriticalPath?: boolean;
  allowMove?: boolean;
  allowResize?: boolean;
  allowEdit?: boolean;
  searchable?: boolean;
  filterText?: string;
  onFilterTextChange?: (text: string) => void;
  leftPaneWidth?: number;
  rowHeight?: number;
  defaultExpandedIds?: string[];
  onTaskClick?: (task: GanttTask) => void;
  onTaskDoubleClick?: (task: GanttTask) => void;
  onTaskMove?: (task: GanttTask, newStart: Date, newEnd: Date) => void;
  onTaskResize?: (task: GanttTask, newStart: Date, newEnd: Date) => void;
  onTaskUpdate?: (task: GanttTask) => void;
  emptyLabel?: string;
}

const DAY_MS = 86_400_000;

interface FlattenedRow {
  task: GanttTask;
  depth: number;
  isSummary: boolean;
  effectiveStart: Date;
  effectiveEnd: Date;
  effectiveProgress: number;
}

interface DragState {
  taskId: string;
  mode: "move" | "resize-start" | "resize-end";
  startX: number;
  origStartMs: number;
  origEndMs: number;
  deltaMs: number;
}

function formatShortDate(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatTickLabel(d: Date, zoom: GanttZoomLevel): string {
  switch (zoom) {
    case "day":
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    case "week":
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    case "month":
      return d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
    case "quarter": {
      const q = Math.floor(d.getMonth() / 3) + 1;
      return `Q${q} ${d.getFullYear()}`;
    }
    case "year":
      return String(d.getFullYear());
  }
}

function getPixelsPerDay(zoom: GanttZoomLevel): number {
  switch (zoom) {
    case "day":
      return 42;
    case "week":
      return 22;
    case "month":
      return 9;
    case "quarter":
      return 4.5;
    case "year":
      return 2;
  }
}

function computeCriticalPathIds(
  tasks: GanttTask[],
  dependencies: GanttDependency[],
): Set<string> {
  if (tasks.length === 0) return new Set();
  const byId = new Map<string, GanttTask>();
  for (const t of tasks) byId.set(t.id, t);

  const succ = new Map<string, GanttDependency[]>();
  const pred = new Map<string, GanttDependency[]>();
  for (const dep of dependencies) {
    if (!byId.has(dep.from) || !byId.has(dep.to)) continue;
    const s = succ.get(dep.from);
    if (s) s.push(dep);
    else succ.set(dep.from, [dep]);
    const p = pred.get(dep.to);
    if (p) p.push(dep);
    else pred.set(dep.to, [dep]);
  }

  // Compute earliest finish and latest finish using topological relaxation
  const duration = new Map<string, number>();
  const es = new Map<string, number>();
  const ef = new Map<string, number>();
  let projectStart = Infinity;
  for (const t of tasks) {
    const s = t.start.getTime();
    const e = Math.max(s + DAY_MS, t.end.getTime());
    if (s < projectStart) projectStart = s;
    duration.set(t.id, e - s);
    es.set(t.id, s);
    ef.set(t.id, e);
  }

  // Forward pass (Bellman-Ford style, handles arbitrary order)
  for (let iter = 0; iter < tasks.length; iter++) {
    let changed = false;
    for (const dep of dependencies) {
      if (!byId.has(dep.from) || !byId.has(dep.to)) continue;
      const type = dep.type ?? "FS";
      const fromEs = es.get(dep.from) ?? projectStart;
      const fromEf = ef.get(dep.from) ?? projectStart;
      const toDur = duration.get(dep.to) ?? DAY_MS;
      const curEs = es.get(dep.to) ?? projectStart;
      let candidateEs = curEs;
      if (type === "FS") candidateEs = Math.max(curEs, fromEf);
      else if (type === "SS") candidateEs = Math.max(curEs, fromEs);
      else if (type === "FF") candidateEs = Math.max(curEs, fromEf - toDur);
      else if (type === "SF") candidateEs = Math.max(curEs, fromEs - toDur);

      if (candidateEs > curEs) {
        es.set(dep.to, candidateEs);
        ef.set(dep.to, candidateEs + toDur);
        changed = true;
      }
    }
    if (!changed) break;
  }

  let projectEnd = -Infinity;
  for (const val of ef.values()) {
    if (val > projectEnd) projectEnd = val;
  }

  // Backward pass
  const lf = new Map<string, number>();
  const ls = new Map<string, number>();
  for (const t of tasks) {
    const dur = duration.get(t.id) ?? DAY_MS;
    lf.set(t.id, projectEnd);
    ls.set(t.id, projectEnd - dur);
  }

  for (let iter = 0; iter < tasks.length; iter++) {
    let changed = false;
    for (const dep of dependencies) {
      if (!byId.has(dep.from) || !byId.has(dep.to)) continue;
      const type = dep.type ?? "FS";
      const fromDur = duration.get(dep.from) ?? DAY_MS;
      const toLs = ls.get(dep.to) ?? projectEnd;
      const toLf = lf.get(dep.to) ?? projectEnd;
      const curLf = lf.get(dep.from) ?? projectEnd;
      let candidateLf = curLf;
      if (type === "FS") candidateLf = Math.min(curLf, toLs);
      else if (type === "SS") candidateLf = Math.min(curLf, toLs + fromDur);
      else if (type === "FF") candidateLf = Math.min(curLf, toLf);
      else if (type === "SF") candidateLf = Math.min(curLf, toLf + fromDur);

      if (candidateLf < curLf) {
        lf.set(dep.from, candidateLf);
        ls.set(dep.from, candidateLf - fromDur);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const critical = new Set<string>();
  const tolerance = DAY_MS * 0.1;
  for (const t of tasks) {
    const slack = (ls.get(t.id) ?? 0) - (es.get(t.id) ?? 0);
    if (slack <= tolerance) {
      critical.add(t.id);
    }
  }
  return critical;
}

export function Gantt({
  tasks,
  dependencies = [],
  markers = [],
  columns,
  zoomLevel: controlledZoom,
  defaultZoomLevel = "week",
  onZoomLevelChange,
  showToolbar = true,
  showTodayLine = true,
  todayDate,
  showWeekends = false,
  showBaselines = true,
  showCriticalPath = false,
  allowMove = false,
  allowResize = false,
  allowEdit = false,
  searchable = false,
  filterText: controlledFilter,
  onFilterTextChange,
  leftPaneWidth: initialLeftPaneWidth = 260,
  rowHeight = 40,
  defaultExpandedIds,
  onTaskClick,
  onTaskDoubleClick,
  onTaskMove,
  onTaskResize,
  onTaskUpdate,
  emptyLabel = "No scheduled tasks",
  className = "",
  style,
  ...rest
}: GanttProps) {
  const [internalZoom, setInternalZoom] = useState<GanttZoomLevel>(defaultZoomLevel);
  const arrowMarkerId = `dx-gantt-arrow-${useId().replace(/:/g, "")}`;
  const zoom = controlledZoom ?? internalZoom;
  const setZoom = useCallback(
    (next: GanttZoomLevel) => {
      if (controlledZoom === undefined) setInternalZoom(next);
      onZoomLevelChange?.(next);
    },
    [controlledZoom, onZoomLevelChange],
  );

  const [leftWidth, setLeftWidth] = useState(initialLeftPaneWidth);
  useEffect(() => {
    setLeftWidth(initialLeftPaneWidth);
  }, [initialLeftPaneWidth]);

  const [panOffsetDays, setPanOffsetDays] = useState(0);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);
  const [internalFilter, setInternalFilter] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const timelineScrollRef = useRef<HTMLDivElement>(null);
  const dragDidMoveRef = useRef(false);
  const paneResizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      paneResizeCleanupRef.current?.();
    },
    [],
  );

  const activeFilter = (controlledFilter ?? internalFilter).trim().toLowerCase();

  const filteredTasks = useMemo(() => {
    if (!activeFilter) return tasks;
    const byId = new Map(tasks.map((t) => [t.id, t]));
    const keep = new Set<string>();
    for (const t of tasks) {
      if (
        t.title.toLowerCase().includes(activeFilter) ||
        (t.group && t.group.toLowerCase().includes(activeFilter)) ||
        (t.assignee && t.assignee.toLowerCase().includes(activeFilter))
      ) {
        keep.add(t.id);
        let cur = t.parentId;
        while (cur && byId.has(cur)) {
          keep.add(cur);
          cur = byId.get(cur)?.parentId;
        }
      }
    }
    return tasks.filter((t) => keep.has(t.id));
  }, [tasks, activeFilter]);

  const commitInlineEdit = useCallback(() => {
    if (!editingTaskId) return;
    const target = tasks.find((t) => t.id === editingTaskId);
    const trimmed = editingTitle.trim();
    setEditingTaskId(null);
    if (target && trimmed && trimmed !== target.title) {
      onTaskUpdate?.({ ...target, title: trimmed });
    }
  }, [editingTaskId, editingTitle, tasks, onTaskUpdate]);

  // Build parent -> children hierarchy and rollup dates/progress
  const { parentIds, childrenMap, rollupMap } = useMemo(() => {
    const pIds = new Set<string>();
    const cMap = new Map<string, GanttTask[]>();
    const idSet = new Set(tasks.map((t) => t.id));
    for (const t of tasks) {
      if (t.parentId && idSet.has(t.parentId)) {
        pIds.add(t.parentId);
        const arr = cMap.get(t.parentId);
        if (arr) arr.push(t);
        else cMap.set(t.parentId, [t]);
      }
    }

    const rMap = new Map<string, { start: Date; end: Date; progress: number }>();
    const computeRollup = (task: GanttTask): { start: Date; end: Date; progress: number } => {
      const existing = rMap.get(task.id);
      if (existing) return existing;
      const kids = cMap.get(task.id);
      if (!kids || kids.length === 0) {
        const res = {
          start: task.start,
          end: task.end,
          progress: Math.max(0, Math.min(100, task.progress ?? 0)),
        };
        rMap.set(task.id, res);
        return res;
      }
      let minS = Infinity;
      let maxE = -Infinity;
      let progSum = 0;
      for (const k of kids) {
        const kr = computeRollup(k);
        if (kr.start.getTime() < minS) minS = kr.start.getTime();
        if (kr.end.getTime() > maxE) maxE = kr.end.getTime();
        progSum += kr.progress;
      }
      const res = {
        start: new Date(minS),
        end: new Date(maxE),
        progress: Math.round(progSum / kids.length),
      };
      rMap.set(task.id, res);
      return res;
    };

    for (const t of tasks) computeRollup(t);
    return { parentIds: pIds, childrenMap: cMap, rollupMap: rMap };
  }, [tasks]);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    if (defaultExpandedIds) return new Set(defaultExpandedIds);
    return new Set(parentIds);
  });

  // Ensure newly added parents default to expanded if uncontrolled
  const knownParentsRef = useRef<Set<string>>(new Set(parentIds));
  useEffect(() => {
    if (defaultExpandedIds) return;
    let added = false;
    const next = new Set(expandedIds);
    for (const pid of parentIds) {
      if (!knownParentsRef.current.has(pid)) {
        knownParentsRef.current.add(pid);
        next.add(pid);
        added = true;
      }
    }
    if (added) setExpandedIds(next);
  }, [parentIds, defaultExpandedIds, expandedIds]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Flatten visible rows in hierarchy order
  const rows = useMemo<FlattenedRow[]>(() => {
    const filteredIds = new Set(filteredTasks.map((t) => t.id));
    const idSet = new Set(tasks.map((t) => t.id));
    const roots = filteredTasks.filter((t) => !t.parentId || !idSet.has(t.parentId));
    const out: FlattenedRow[] = [];

    const visit = (task: GanttTask, depth: number) => {
      const kids = childrenMap.get(task.id);
      const isSummary = Boolean(kids && kids.length > 0);
      const rolled = rollupMap.get(task.id) ?? {
        start: task.start,
        end: task.end,
        progress: task.progress ?? 0,
      };
      out.push({
        task,
        depth,
        isSummary,
        effectiveStart: rolled.start,
        effectiveEnd: rolled.end,
        effectiveProgress: rolled.progress,
      });
      if (isSummary && (expandedIds.has(task.id) || Boolean(activeFilter))) {
        for (const k of kids!) {
          if (filteredIds.has(k.id)) visit(k, depth + 1);
        }
      }
    };

    for (const r of roots) visit(r, 0);
    return out;
  }, [tasks, filteredTasks, activeFilter, childrenMap, rollupMap, expandedIds]);

  // Critical path
  const criticalIds = useMemo(() => {
    if (!showCriticalPath) return new Set<string>();
    const leafTasks = tasks.filter((t) => !parentIds.has(t.id));
    return computeCriticalPathIds(leafTasks.length > 0 ? leafTasks : tasks, dependencies);
  }, [showCriticalPath, tasks, parentIds, dependencies]);

  // Compute timeline domain
  const { minMs, totalMs, totalWidthPx, pxPerDay, ticks, weekendStrips } = useMemo(() => {
    if (tasks.length === 0) {
      return {
        minMs: 0,
        totalMs: DAY_MS,
        totalWidthPx: 600,
        pxPerDay: 22,
        ticks: [] as Array<{ ms: number; label: string; leftPx: number }>,
        weekendStrips: [] as Array<{ leftPx: number; widthPx: number }>,
      };
    }

    let min = Infinity;
    let max = -Infinity;
    for (const t of tasks) {
      const s = t.start.getTime();
      const e = Math.max(s + DAY_MS, t.end.getTime());
      if (s < min) min = s;
      if (e > max) max = e;
      if (t.baselineStart && t.baselineStart.getTime() < min) min = t.baselineStart.getTime();
      if (t.baselineEnd && t.baselineEnd.getTime() > max) max = t.baselineEnd.getTime();
    }

    // Add padding of 2 days on each side + panOffsetDays
    const padMs = DAY_MS * 2;
    const startMs = min - padMs + panOffsetDays * DAY_MS;
    const endMs = max + padMs + panOffsetDays * DAY_MS;
    const spanMs = Math.max(DAY_MS * 7, endMs - startMs);
    const totalDays = spanMs / DAY_MS;
    const ppd = getPixelsPerDay(zoom);
    const widthPx = Math.max(560, Math.round(totalDays * ppd));
    const effectivePpd = widthPx / totalDays;

    // Generate ticks according to zoom level
    const generatedTicks: Array<{ ms: number; label: string; leftPx: number }> = [];
    const stepDays =
      zoom === "day"
        ? 1
        : zoom === "week"
          ? 7
          : zoom === "month"
            ? 30
            : zoom === "quarter"
              ? 90
              : 365;
    const stepMs = stepDays * DAY_MS;
    const count = Math.min(120, Math.max(2, Math.ceil(spanMs / stepMs) + 1));
    for (let i = 0; i < count; i++) {
      const tMs = startMs + i * stepMs;
      if (tMs > startMs + spanMs) break;
      const leftPx = ((tMs - startMs) / spanMs) * widthPx;
      generatedTicks.push({
        ms: tMs,
        label: formatTickLabel(new Date(tMs), zoom),
        leftPx,
      });
    }

    // Weekend strips for day/week zoom
    const weekends: Array<{ leftPx: number; widthPx: number }> = [];
    if (showWeekends && (zoom === "day" || zoom === "week")) {
      const firstDay = new Date(startMs);
      firstDay.setHours(0, 0, 0, 0);
      let cursor = firstDay.getTime();
      while (cursor < startMs + spanMs) {
        const day = new Date(cursor).getDay();
        if (day === 0 || day === 6) {
          const leftPx = ((cursor - startMs) / spanMs) * widthPx;
          weekends.push({ leftPx, widthPx: effectivePpd });
        }
        cursor += DAY_MS;
      }
    }

    return {
      minMs: startMs,
      totalMs: spanMs,
      totalWidthPx: widthPx,
      pxPerDay: effectivePpd,
      ticks: generatedTicks,
      weekendStrips: weekends,
    };
  }, [tasks, zoom, panOffsetDays, showWeekends]);

  // Helper to get bar geometry for a row (accounting for active drag)
  const getRowBarPx = useCallback(
    (row: FlattenedRow) => {
      let sMs = row.effectiveStart.getTime();
      let eMs = row.task.milestone
        ? sMs
        : Math.max(sMs + DAY_MS * 0.5, row.effectiveEnd.getTime());

      if (dragState && dragState.taskId === row.task.id) {
        if (dragState.mode === "move") {
          sMs = dragState.origStartMs + dragState.deltaMs;
          eMs = dragState.origEndMs + dragState.deltaMs;
        } else if (dragState.mode === "resize-start") {
          sMs = Math.min(dragState.origEndMs - DAY_MS, dragState.origStartMs + dragState.deltaMs);
          eMs = dragState.origEndMs;
        } else if (dragState.mode === "resize-end") {
          sMs = dragState.origStartMs;
          eMs = Math.max(dragState.origStartMs + DAY_MS, dragState.origEndMs + dragState.deltaMs);
        }
      }

      const leftPx = ((sMs - minMs) / totalMs) * totalWidthPx;
      const widthPx = row.task.milestone
        ? 16
        : Math.max(12, ((eMs - sMs) / totalMs) * totalWidthPx);
      return { leftPx, widthPx, startMs: sMs, endMs: eMs };
    },
    [dragState, minMs, totalMs, totalWidthPx],
  );

  // Pointer drag handlers for move/resize
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startX;
      if (Math.abs(dx) > 3) dragDidMoveRef.current = true;
      const daysDelta = Math.round(dx / pxPerDay);
      setDragState((prev) => (prev ? { ...prev, deltaMs: daysDelta * DAY_MS } : null));
    };

    const handleUp = () => {
      const current = dragState;
      setDragState(null);
      if (current.deltaMs === 0) return;
      const task = tasks.find((t) => t.id === current.taskId);
      if (!task) return;
      if (current.mode === "move") {
        const newStart = new Date(current.origStartMs + current.deltaMs);
        const newEnd = new Date(current.origEndMs + current.deltaMs);
        onTaskMove?.(task, newStart, newEnd);
      } else if (current.mode === "resize-start") {
        const newStart = new Date(
          Math.min(current.origEndMs - DAY_MS, current.origStartMs + current.deltaMs),
        );
        onTaskResize?.(task, newStart, new Date(current.origEndMs));
      } else if (current.mode === "resize-end") {
        const newEnd = new Date(
          Math.max(current.origStartMs + DAY_MS, current.origEndMs + current.deltaMs),
        );
        onTaskResize?.(task, new Date(current.origStartMs), newEnd);
      }
    };

    const handleCancel = () => {
      setDragState(null);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleCancel);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleCancel);
    };
  }, [dragState, pxPerDay, tasks, onTaskMove, onTaskResize]);

  const startBarDrag = (
    e: ReactPointerEvent,
    row: FlattenedRow,
    mode: DragState["mode"],
  ) => {
    if (row.isSummary) return;
    if (mode === "move" && !allowMove) return;
    if ((mode === "resize-start" || mode === "resize-end") && !allowResize) return;
    e.stopPropagation();
    e.preventDefault();
    dragDidMoveRef.current = false;
    setDragState({
      taskId: row.task.id,
      mode,
      startX: e.clientX,
      origStartMs: row.effectiveStart.getTime(),
      origEndMs: Math.max(row.effectiveStart.getTime() + DAY_MS, row.effectiveEnd.getTime()),
      deltaMs: 0,
    });
  };

  // Resizable left-pane splitter
  const startPaneResize = (e: ReactPointerEvent) => {
    e.preventDefault();
    paneResizeCleanupRef.current?.();
    const startX = e.clientX;
    const startW = leftWidth;
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(160, Math.min(520, startW + (ev.clientX - startX)));
      setLeftWidth(next);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      if (paneResizeCleanupRef.current === cleanup) {
        paneResizeCleanupRef.current = null;
      }
    };
    paneResizeCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  };

  // Compute SVG dependency connector paths
  const dependencyPaths = useMemo(() => {
    if (dependencies.length === 0) return [];
    const rowIndexMap = new Map<string, number>();
    const geomMap = new Map<string, { leftPx: number; widthPx: number; y: number }>();

    rows.forEach((row, idx) => {
      rowIndexMap.set(row.task.id, idx);
      const { leftPx, widthPx } = getRowBarPx(row);
      geomMap.set(row.task.id, {
        leftPx,
        widthPx,
        y: idx * rowHeight + rowHeight / 2,
      });
    });

    const paths: Array<{ key: string; d: string; critical: boolean }> = [];
    dependencies.forEach((dep, idx) => {
      const from = geomMap.get(dep.from);
      const to = geomMap.get(dep.to);
      if (!from || !to) return;
      const type = dep.type ?? "FS";
      const x1 = type === "SS" || type === "SF" ? from.leftPx : from.leftPx + from.widthPx;
      const y1 = from.y;
      const x2 = type === "FF" || type === "SF" ? to.leftPx + to.widthPx : to.leftPx;
      const y2 = to.y;
      const gap = 10;

      let d: string;
      if (type === "FS") {
        if (x2 >= x1 + gap) {
          const midX = x1 + (x2 - x1) / 2;
          d = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
        } else {
          const midY = y1 + (y2 > y1 ? rowHeight / 2 : -rowHeight / 2);
          d = `M ${x1} ${y1} L ${x1 + gap} ${y1} L ${x1 + gap} ${midY} L ${x2 - gap} ${midY} L ${x2 - gap} ${y2} L ${x2} ${y2}`;
        }
      } else if (type === "SS") {
        const elbowX = Math.min(x1, x2) - gap;
        d = `M ${x1} ${y1} L ${elbowX} ${y1} L ${elbowX} ${y2} L ${x2} ${y2}`;
      } else if (type === "FF") {
        const elbowX = Math.max(x1, x2) + gap;
        d = `M ${x1} ${y1} L ${elbowX} ${y1} L ${elbowX} ${y2} L ${x2} ${y2}`;
      } else {
        // SF
        const midX = x1 - gap;
        d = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
      }

      const isCrit =
        showCriticalPath && criticalIds.has(dep.from) && criticalIds.has(dep.to);
      paths.push({ key: dep.id ?? `${dep.from}-${dep.to}-${idx}`, d, critical: isCrit });
    });

    return paths;
  }, [dependencies, rows, rowHeight, getRowBarPx, showCriticalPath, criticalIds]);

  const effectiveTodayMs = (todayDate ?? new Date()).getTime();
  const todayLeftPx =
    showTodayLine && effectiveTodayMs >= minMs && effectiveTodayMs <= minMs + totalMs
      ? ((effectiveTodayMs - minMs) / totalMs) * totalWidthPx
      : null;

  const panStepDays = zoom === "day" ? 3 : zoom === "week" ? 7 : zoom === "month" ? 30 : 90;

  if (tasks.length === 0) {
    return <EmptyState title={emptyLabel} className={className} style={style} />;
  }

  const totalBodyHeight = rows.length * rowHeight;

  return (
    <div className={`dx-gantt ${className}`.trim()} style={style} {...rest}>
      {showToolbar ? (
        <div className="dx-gantt__toolbar">
          <div className="dx-gantt__toolbar-group" role="group" aria-label="Timeline navigation">
            <button
              type="button"
              className="dx-gantt__tool-btn"
              onClick={() => setPanOffsetDays((d) => d - panStepDays)}
              aria-label="Pan backward"
            >
              <Icon name="chevron_left" size={16} />
            </button>
            <button
              type="button"
              className="dx-gantt__tool-btn"
              onClick={() => setPanOffsetDays(0)}
            >
              Fit
            </button>
            <button
              type="button"
              className="dx-gantt__tool-btn"
              onClick={() => setPanOffsetDays((d) => d + panStepDays)}
              aria-label="Pan forward"
            >
              <Icon name="chevron_right" size={16} />
            </button>
          </div>

          {searchable ? (
            <input
              type="search"
              className="dx-pivot__filter-input"
              placeholder="Filter tasks..."
              aria-label="Filter tasks"
              value={controlledFilter ?? internalFilter}
              onChange={(e) => {
                if (controlledFilter === undefined) setInternalFilter(e.target.value);
                onFilterTextChange?.(e.target.value);
              }}
            />
          ) : null}

          <div className="dx-gantt__toolbar-group" role="group" aria-label="Zoom level">
            {(["day", "week", "month", "quarter", "year"] as GanttZoomLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`dx-gantt__tool-btn ${zoom === lvl ? "dx-gantt__tool-btn--active" : ""}`.trim()}
                aria-pressed={zoom === lvl}
                onClick={() => setZoom(lvl)}
              >
                {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="dx-gantt__split">
        {/* Left task table pane */}
        <div className="dx-gantt__left-pane" style={{ width: `${leftWidth}px`, minWidth: `${leftWidth}px` }}>
          <div className="dx-gantt__pane-header">
            {columns && columns.length > 0 ? (
              columns.map((col) => (
                <div
                  key={col.id}
                  className="dx-gantt__col-cell"
                  style={col.width ? { width: `${col.width}px`, flex: "none" } : undefined}
                >
                  {col.title}
                </div>
              ))
            ) : (
              <div className="dx-gantt__col-cell">Task</div>
            )}
          </div>

          <div className="dx-gantt__left-body">
            {rows.map((row) => {
              const { task, depth, isSummary } = row;
              const isExpanded = expandedIds.has(task.id);
              const isCritical = showCriticalPath && criticalIds.has(task.id);
              return (
                <div
                  key={task.id}
                  className={`dx-gantt__left-row ${isSummary ? "dx-gantt__left-row--summary" : ""} ${hoveredTaskId === task.id ? "dx-gantt__left-row--hover" : ""}`.trim()}
                  style={{ height: `${rowHeight}px` }}
                  onMouseEnter={() => setHoveredTaskId(task.id)}
                  onMouseLeave={() => setHoveredTaskId(null)}
                >
                  {columns && columns.length > 0 ? (
                    columns.map((col, colIdx) => (
                      <div
                        key={col.id}
                        className="dx-gantt__col-cell"
                        style={col.width ? { width: `${col.width}px`, flex: "none" } : undefined}
                      >
                        {colIdx === 0 ? (
                          <span
                            className="dx-gantt__tree-cell"
                            style={{ paddingInlineStart: `${depth * 16}px` }}
                          >
                            {isSummary ? (
                              <button
                                type="button"
                                className="dx-gantt__expand-btn"
                                onClick={() => toggleExpand(task.id)}
                                aria-label={isExpanded ? `Collapse ${task.title}` : `Expand ${task.title}`}
                                aria-expanded={isExpanded}
                              >
                                <Icon name={isExpanded ? "expand_more" : "chevron_right"} size={14} />
                              </button>
                            ) : (
                              <span className="dx-gantt__expand-spacer" aria-hidden="true" />
                            )}
                            {editingTaskId === task.id ? (
                              <input
                                type="text"
                                className="dx-gantt__inline-input"
                                aria-label={`Edit ${task.title}`}
                                value={editingTitle}
                                autoFocus
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onBlur={commitInlineEdit}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitInlineEdit();
                                  if (e.key === "Escape") setEditingTaskId(null);
                                }}
                              />
                            ) : col.render ? (
                              col.render(task, { depth, isSummary })
                            ) : (
                              <span
                                className={`dx-gantt__task-title ${isCritical ? "dx-gantt__task-title--critical" : ""}`.trim()}
                                onDoubleClick={() => {
                                  if (!allowEdit) return;
                                  setEditingTaskId(task.id);
                                  setEditingTitle(task.title);
                                }}
                              >
                                {task.title}
                              </span>
                            )}
                          </span>
                        ) : col.render ? (
                          col.render(task, { depth, isSummary })
                        ) : (
                          String(task.data?.[col.id] ?? "")
                        )}
                      </div>
                    ))
                  ) : (
                    <div
                      className="dx-gantt__col-cell dx-gantt__label-col"
                      style={{ paddingInlineStart: `${12 + depth * 16}px` }}
                    >
                      <div className="dx-gantt__tree-cell">
                        {isSummary ? (
                          <button
                            type="button"
                            className="dx-gantt__expand-btn"
                            onClick={() => toggleExpand(task.id)}
                            aria-label={isExpanded ? `Collapse ${task.title}` : `Expand ${task.title}`}
                            aria-expanded={isExpanded}
                          >
                            <Icon name={isExpanded ? "expand_more" : "chevron_right"} size={14} />
                          </button>
                        ) : null}
                        <div className="dx-gantt__task-meta">
                          {editingTaskId === task.id ? (
                            <input
                              type="text"
                              className="dx-gantt__inline-input"
                              aria-label={`Edit ${task.title}`}
                              value={editingTitle}
                              autoFocus
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={commitInlineEdit}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitInlineEdit();
                                if (e.key === "Escape") setEditingTaskId(null);
                              }}
                            />
                          ) : (
                            <span
                              className={`dx-gantt__task-title ${isCritical ? "dx-gantt__task-title--critical" : ""}`.trim()}
                              onDoubleClick={() => {
                                if (!allowEdit) return;
                                setEditingTaskId(task.id);
                                setEditingTitle(task.title);
                              }}
                            >
                              {task.title}
                            </span>
                          )}
                          {task.group ? <span className="dx-gantt__task-group">{task.group}</span> : null}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Splitter handle */}
        <div
          className="dx-gantt__splitter"
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-valuemin={160}
          aria-valuemax={520}
          aria-valuenow={leftWidth}
          aria-label="Resize task table"
          onPointerDown={startPaneResize}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 40 : 16;
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setLeftWidth((w) => Math.max(160, w - step));
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setLeftWidth((w) => Math.min(520, w + step));
            } else if (e.key === "Home") {
              e.preventDefault();
              setLeftWidth(160);
            } else if (e.key === "End") {
              e.preventDefault();
              setLeftWidth(520);
            }
          }}
        />

        {/* Right timeline pane */}
        <div className="dx-gantt__timeline-pane" ref={timelineScrollRef}>
          <div className="dx-gantt__timeline-canvas" style={{ width: `${totalWidthPx}px` }}>
            <div className="dx-gantt__timeline-head">
              {ticks.map((tick, idx) => (
                <span
                  key={idx}
                  className="dx-gantt__tick"
                  style={{ insetInlineStart: `${tick.leftPx}px` }}
                >
                  {tick.label}
                </span>
              ))}
            </div>

            <div className="dx-gantt__timeline-body" style={{ height: `${totalBodyHeight}px` }}>
              {/* Vertical grid lines */}
              {ticks.map((tick, idx) => (
                <div
                  key={`grid-${idx}`}
                  className="dx-gantt__gridline"
                  style={{ insetInlineStart: `${tick.leftPx}px` }}
                  aria-hidden="true"
                />
              ))}

              {/* Weekend shading */}
              {weekendStrips.map((w, idx) => (
                <div
                  key={`wk-${idx}`}
                  className="dx-gantt__weekend"
                  style={{ insetInlineStart: `${w.leftPx}px`, width: `${w.widthPx}px` }}
                  aria-hidden="true"
                />
              ))}

              {/* Today line */}
              {todayLeftPx !== null ? (
                <div
                  className="dx-gantt__today-line"
                  style={{ insetInlineStart: `${todayLeftPx}px` }}
                  title="Today"
                >
                  <span className="dx-gantt__today-badge">Today</span>
                </div>
              ) : null}

              {/* Custom markers */}
              {markers.map((marker, idx) => {
                const mMs = marker.date.getTime();
                if (mMs < minMs || mMs > minMs + totalMs) return null;
                const leftPx = ((mMs - minMs) / totalMs) * totalWidthPx;
                return (
                  <div
                    key={`marker-${idx}`}
                    className="dx-gantt__marker"
                    style={{
                      insetInlineStart: `${leftPx}px`,
                      ...(marker.color ? { borderInlineStartColor: marker.color } : undefined),
                    }}
                    title={marker.label ?? formatShortDate(marker.date)}
                  >
                    {marker.label ? (
                      <span
                        className="dx-gantt__marker-label"
                        style={marker.color ? { background: marker.color } : undefined}
                      >
                        {marker.label}
                      </span>
                    ) : null}
                  </div>
                );
              })}

              {/* SVG dependency connectors */}
              {dependencyPaths.length > 0 ? (
                <svg
                  className="dx-gantt__deps-svg"
                  width={totalWidthPx}
                  height={totalBodyHeight}
                  aria-hidden="true"
                >
                  <defs>
                    <marker
                      id={arrowMarkerId}
                      viewBox="0 0 8 8"
                      refX="7"
                      refY="4"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto"
                    >
                      <path d="M 0 1 L 7 4 L 0 7 z" fill="currentColor" />
                    </marker>
                  </defs>
                  {dependencyPaths.map((p) => (
                    <path
                      key={p.key}
                      d={p.d}
                      className={`dx-gantt__dep-line ${p.critical ? "dx-gantt__dep-line--critical" : ""}`.trim()}
                      markerEnd={`url(#${arrowMarkerId})`}
                    />
                  ))}
                </svg>
              ) : null}

              {/* Task rows & bars */}
              {rows.map((row) => {
                const { task, isSummary, effectiveProgress } = row;
                const { leftPx, widthPx, startMs, endMs } = getRowBarPx(row);
                const isCritical = showCriticalPath && criticalIds.has(task.id);
                const hasBaseline =
                  showBaselines && task.baselineStart && task.baselineEnd;
                const baseLeftPx = hasBaseline
                  ? ((task.baselineStart!.getTime() - minMs) / totalMs) * totalWidthPx
                  : 0;
                const baseWidthPx = hasBaseline
                  ? Math.max(
                      8,
                      ((task.baselineEnd!.getTime() - task.baselineStart!.getTime()) / totalMs) *
                        totalWidthPx,
                    )
                  : 0;

                return (
                  <div
                    key={task.id}
                    className={`dx-gantt__track-row ${hoveredTaskId === task.id ? "dx-gantt__track-row--hover" : ""}`.trim()}
                    style={{ height: `${rowHeight}px` }}
                    onMouseEnter={() => setHoveredTaskId(task.id)}
                    onMouseLeave={() => setHoveredTaskId(null)}
                  >
                    {hasBaseline ? (
                      <div
                        className="dx-gantt__baseline"
                        style={{
                          insetInlineStart: `${baseLeftPx}px`,
                          width: `${baseWidthPx}px`,
                        }}
                        title={`Baseline: ${formatShortDate(task.baselineStart!)} – ${formatShortDate(task.baselineEnd!)}`}
                      />
                    ) : null}

                    {task.milestone ? (
                      <button
                        type="button"
                        className={`dx-gantt__milestone ${isCritical ? "dx-gantt__milestone--critical" : ""}`.trim()}
                        style={{
                          insetInlineStart: `${leftPx}px`,
                          ...(task.color ? { background: task.color } : undefined),
                        }}
                        onClick={() => onTaskClick?.(task)}
                        onDoubleClick={() => onTaskDoubleClick?.(task)}
                        title={`${task.title} (Milestone: ${formatShortDate(new Date(startMs))})`}
                        aria-label={`${task.title} milestone`}
                      />
                    ) : (
                      <div
                        className={`dx-gantt__bar ${isSummary ? "dx-gantt__bar--summary" : ""} ${isCritical ? "dx-gantt__bar--critical" : ""} ${allowMove && !isSummary ? "dx-gantt__bar--draggable" : ""}`.trim()}
                        style={{
                          insetInlineStart: `${leftPx}px`,
                          width: `${widthPx}px`,
                          ...(task.color && !isCritical ? { background: task.color } : undefined),
                        }}
                        role="button"
                        tabIndex={0}
                        onPointerDown={(e) => startBarDrag(e, row, "move")}
                        onClick={() => {
                          if (dragDidMoveRef.current) {
                            dragDidMoveRef.current = false;
                            return;
                          }
                          onTaskClick?.(task);
                        }}
                        onDoubleClick={() => onTaskDoubleClick?.(task)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onTaskClick?.(task);
                            return;
                          }
                          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                          if (isSummary) return;
                          const origStartMs = row.effectiveStart.getTime();
                          const origEndMs = Math.max(origStartMs + DAY_MS, row.effectiveEnd.getTime());
                          const deltaMs = (e.key === "ArrowRight" ? 1 : -1) * DAY_MS;
                          if (e.shiftKey || e.altKey) {
                            if (!allowResize) return;
                            e.preventDefault();
                            const newEnd = new Date(Math.max(origStartMs + DAY_MS, origEndMs + deltaMs));
                            onTaskResize?.(task, new Date(origStartMs), newEnd);
                          } else if (allowMove) {
                            e.preventDefault();
                            onTaskMove?.(task, new Date(origStartMs + deltaMs), new Date(origEndMs + deltaMs));
                          }
                        }}
                        title={`${task.title}: ${formatShortDate(new Date(startMs))} – ${formatShortDate(new Date(endMs))} (${effectiveProgress}%)`}
                      >
                        {effectiveProgress > 0 ? (
                          <span
                            className="dx-gantt__progress"
                            style={{ width: `${effectiveProgress}%` }}
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="dx-gantt__bar-label">{task.title}</span>

                        {allowResize && !isSummary ? (
                          <>
                            <span
                              role="separator"
                              tabIndex={0}
                              aria-orientation="vertical"
                              aria-label={`Resize start of ${task.title}`}
                              className="dx-gantt__resize-handle dx-gantt__resize-handle--start"
                              onPointerDown={(e) => startBarDrag(e, row, "resize-start")}
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => {
                                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                                e.preventDefault();
                                e.stopPropagation();
                                const origStartMs = row.effectiveStart.getTime();
                                const origEndMs = Math.max(origStartMs + DAY_MS, row.effectiveEnd.getTime());
                                const step = (e.shiftKey ? 7 : 1) * DAY_MS;
                                const deltaMs = (e.key === "ArrowRight" ? 1 : -1) * step;
                                const newStart = new Date(Math.min(origEndMs - DAY_MS, origStartMs + deltaMs));
                                onTaskResize?.(task, newStart, new Date(origEndMs));
                              }}
                            />
                            <span
                              role="separator"
                              tabIndex={0}
                              aria-orientation="vertical"
                              aria-label={`Resize end of ${task.title}`}
                              className="dx-gantt__resize-handle dx-gantt__resize-handle--end"
                              onPointerDown={(e) => startBarDrag(e, row, "resize-end")}
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => {
                                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                                e.preventDefault();
                                e.stopPropagation();
                                const origStartMs = row.effectiveStart.getTime();
                                const origEndMs = Math.max(origStartMs + DAY_MS, row.effectiveEnd.getTime());
                                const step = (e.shiftKey ? 7 : 1) * DAY_MS;
                                const deltaMs = (e.key === "ArrowRight" ? 1 : -1) * step;
                                const newEnd = new Date(Math.max(origStartMs + DAY_MS, origEndMs + deltaMs));
                                onTaskResize?.(task, new Date(origStartMs), newEnd);
                              }}
                            />
                          </>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
