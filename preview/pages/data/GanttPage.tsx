import { Breadcrumb, Gantt, Stack, Text, type GanttTask } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const TASKS: GanttTask[] = [
  {
    id: "t1",
    title: "Token Architecture",
    group: "Design System",
    start: new Date(2026, 11, 1),
    end: new Date(2026, 11, 6),
    progress: 100,
  },
  {
    id: "t2",
    title: "DataGrid Virtualization",
    group: "Data",
    start: new Date(2026, 11, 4),
    end: new Date(2026, 11, 12),
    progress: 85,
  },
  {
    id: "t3",
    title: "BI & Visualization Suite",
    group: "Visualization",
    start: new Date(2026, 11, 10),
    end: new Date(2026, 11, 18),
    progress: 60,
  },
  {
    id: "t4",
    title: "AI Components & Docs",
    group: "Release",
    start: new Date(2026, 11, 16),
    end: new Date(2026, 11, 22),
    progress: 40,
  },
];

export function GanttPage({ onAction }: { onAction: (msg: string) => void }) {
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

      <DemoSection title="Project Schedule Timeline" bare>
        <Gantt
          tasks={TASKS}
          onTaskClick={(task) => onAction(`Clicked task: ${task.title} (${task.progress ?? 0}%)`)}
        />
      </DemoSection>
    </Stack>
  );
}
