import { useState } from "react";
import {
  Breadcrumb,
  CheckBox,
  Gantt,
  Stack,
  Text,
  type GanttColumn,
  type GanttDependency,
  type GanttMarker,
  type GanttTask,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const INITIAL_TASKS: GanttTask[] = [
  {
    id: "p1",
    title: "Phase 1 — Design & Tokens",
    start: new Date(2026, 11, 1),
    end: new Date(2026, 11, 8),
    progress: 100,
  },
  {
    id: "t1",
    parentId: "p1",
    title: "Token Architecture",
    group: "Design System",
    assignee: "Aria",
    start: new Date(2026, 11, 1),
    end: new Date(2026, 11, 5),
    baselineStart: new Date(2026, 11, 1),
    baselineEnd: new Date(2026, 11, 4),
    progress: 100,
  },
  {
    id: "t2",
    parentId: "p1",
    title: "Theme Audit & Contrast",
    group: "Design System",
    assignee: "Devon",
    start: new Date(2026, 11, 5),
    end: new Date(2026, 11, 8),
    baselineStart: new Date(2026, 11, 4),
    baselineEnd: new Date(2026, 11, 7),
    progress: 100,
  },
  {
    id: "p2",
    title: "Phase 2 — Enterprise Data Suite",
    start: new Date(2026, 11, 8),
    end: new Date(2026, 11, 20),
    progress: 65,
  },
  {
    id: "t3",
    parentId: "p2",
    title: "DataGrid Virtualization",
    group: "Data",
    assignee: "Maya",
    start: new Date(2026, 11, 8),
    end: new Date(2026, 11, 14),
    baselineStart: new Date(2026, 11, 7),
    baselineEnd: new Date(2026, 11, 13),
    progress: 85,
  },
  {
    id: "t4",
    parentId: "p2",
    title: "Gantt & Pivot Engine",
    group: "Data",
    assignee: "Liam",
    start: new Date(2026, 11, 11),
    end: new Date(2026, 11, 18),
    progress: 55,
  },
  {
    id: "t5",
    parentId: "p2",
    title: "QA & Performance Sign-off",
    group: "Release",
    assignee: "Aria",
    start: new Date(2026, 11, 18),
    end: new Date(2026, 11, 21),
    progress: 20,
  },
  {
    id: "m1",
    title: "v1.0 Launch Milestone",
    start: new Date(2026, 11, 22),
    end: new Date(2026, 11, 22),
    milestone: true,
    assignee: "All",
  },
];

const DEPENDENCIES: GanttDependency[] = [
  { from: "t1", to: "t2", type: "FS" },
  { from: "t2", to: "t3", type: "FS" },
  { from: "t3", to: "t4", type: "SS" },
  { from: "t4", to: "t5", type: "FS" },
  { from: "t5", to: "m1", type: "FS" },
];

const MARKERS: GanttMarker[] = [
  { date: new Date(2026, 11, 15), label: "Code Freeze" },
];

const COLUMNS: GanttColumn[] = [
  { id: "title", title: "Task" },
  {
    id: "assignee",
    title: "Owner",
    width: 72,
    render: (task) => <span>{task.assignee ?? "—"}</span>,
  },
  {
    id: "progress",
    title: "%",
    width: 64,
    render: (task) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{task.progress ?? 0}%</span>,
  },
];

const DEP_DEMO_TASKS: GanttTask[] = [
  { id: "a", title: "Finish-to-Start (A)", start: new Date(2026, 11, 1), end: new Date(2026, 11, 5), progress: 100 },
  { id: "b", title: "Target (B)", start: new Date(2026, 11, 5), end: new Date(2026, 11, 9), progress: 80 },
  { id: "c", title: "Start-to-Start (C)", start: new Date(2026, 11, 5), end: new Date(2026, 11, 11), progress: 60 },
  { id: "d", title: "Finish-to-Finish (D)", start: new Date(2026, 11, 7), end: new Date(2026, 11, 11), progress: 40 },
];

const DEP_DEMO_LINKS: GanttDependency[] = [
  { from: "a", to: "b", type: "FS" },
  { from: "b", to: "c", type: "SS" },
  { from: "c", to: "d", type: "FF" },
];

const ROADMAP_TASKS: GanttTask[] = [
  { id: "q1", title: "Q1 Core Primitives", start: new Date(2026, 0, 5), end: new Date(2026, 2, 28), progress: 100 },
  { id: "q2", title: "Q2 Data & Charts", start: new Date(2026, 3, 1), end: new Date(2026, 5, 30), progress: 75 },
  { id: "q3", title: "Q3 Enterprise Controls", start: new Date(2026, 6, 1), end: new Date(2026, 8, 25), progress: 40 },
  { id: "ga", title: "GA Release", start: new Date(2026, 9, 1), end: new Date(2026, 9, 1), milestone: true },
];

export function GanttPage({ onAction }: { onAction: (msg: string) => void }) {
  const [tasks, setTasks] = useState<GanttTask[]>(INITIAL_TASKS);
  const [showCriticalPath, setShowCriticalPath] = useState(true);
  const [showBaselines, setShowBaselines] = useState(true);
  const [showWeekends, setShowWeekends] = useState(true);

  const handleUpdateDates = (task: GanttTask, newStart: Date, newEnd: Date) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, start: newStart, end: newEnd } : t)),
    );
    onAction(
      `Updated "${task.title}" to ${newStart.toLocaleDateString()} – ${newEnd.toLocaleDateString()}`,
    );
  };

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Gantt", icon: "view_timeline" },
          ]}
        />
        <Text as="h1" variant="h2">
          Gantt
        </Text>
      </Stack>

      <DemoSection
        title="Hierarchical Project Plan (Dependencies, Critical Path, Baselines & Drag/Resize)"
        bare
      >
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={16} wrap>
            <CheckBox
              checked={showCriticalPath}
              onChange={setShowCriticalPath}
              label="Highlight critical path"
            />
            <CheckBox
              checked={showBaselines}
              onChange={setShowBaselines}
              label="Show baselines"
            />
            <CheckBox
              checked={showWeekends}
              onChange={setShowWeekends}
              label="Shade weekends"
            />
          </Stack>

          <Gantt
            tasks={tasks}
            dependencies={DEPENDENCIES}
            markers={MARKERS}
            columns={COLUMNS}
            leftPaneWidth={336}
            todayDate={new Date(2026, 11, 12)}
            showCriticalPath={showCriticalPath}
            showBaselines={showBaselines}
            showWeekends={showWeekends}
            searchable
            allowEdit
            allowMove
            allowResize
            onTaskMove={handleUpdateDates}
            onTaskResize={handleUpdateDates}
            onTaskUpdate={(updated) => {
              setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
              onAction(`Renamed task to "${updated.title}"`);
            }}
            onTaskClick={(task) => onAction(`Clicked task: ${task.title} (${task.progress ?? 0}%)`)}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Dependency Types (FS, SS, FF)" bare>
        <Gantt
          tasks={DEP_DEMO_TASKS}
          dependencies={DEP_DEMO_LINKS}
          showTodayLine={false}
          showBaselines={false}
          leftPaneWidth={200}
          defaultZoomLevel="week"
        />
      </DemoSection>

      <DemoSection title="Annual Roadmap (Quarter Zoom & Milestone)" bare>
        <Gantt
          tasks={ROADMAP_TASKS}
          markers={[{ date: new Date(2026, 5, 15), label: "Mid-Year Review" }]}
          showTodayLine={false}
          showBaselines={false}
          leftPaneWidth={200}
          defaultZoomLevel="quarter"
        />
      </DemoSection>
    </Stack>
  );
}
