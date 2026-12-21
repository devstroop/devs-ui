# Build a Kanban Board

In this tutorial, you will build an interactive multi-column Kanban board using `DropZoneContainer` and `DropZone`. Cards can be dragged across status columns with custom drop rules, visual status tones, and empty-column fallbacks.

## Prerequisites

- A React 19 project with `@devstroop/devs-ui` installed (see [Quickstart](quickstart.md)).

## Step 1: Model tasks and columns

Create `src/KanbanBoard.tsx` and define the task shape, column statuses, and initial cards.

```tsx
import { useState } from "react";
import {
  Badge,
  Button,
  DropZone,
  DropZoneContainer,
  Stack,
  Text,
  type DropZoneItemEventArgs,
} from "@devstroop/devs-ui";

type ColumnStatus = "backlog" | "in-progress" | "review" | "done";

interface TaskCard {
  id: string;
  title: string;
  assignee: string;
  priority: "high" | "normal";
  status: ColumnStatus;
}

const INITIAL_TASKS: TaskCard[] = [
  { id: "t-1", title: "Audit token contrast in dark mode", assignee: "Ada", priority: "high", status: "backlog" },
  { id: "t-2", title: "Document DataFilter operators", assignee: "Grace", priority: "normal", status: "backlog" },
  { id: "t-3", title: "Add keyboard focus ring to DropZone", assignee: "Alan", priority: "high", status: "in-progress" },
  { id: "t-4", title: "Verify mdBook build in CI", assignee: "Ada", priority: "normal", status: "review" },
  { id: "t-5", title: "Publish v0.1.0 release notes", assignee: "Grace", priority: "normal", status: "done" },
];

const COLUMNS: Array<{
  value: ColumnStatus;
  title: string;
  tone: "neutral" | "info" | "warn" | "ok";
}> = [
  { value: "backlog", title: "Backlog", tone: "neutral" },
  { value: "in-progress", title: "In Progress", tone: "info" },
  { value: "review", title: "In Review", tone: "warn" },
  { value: "done", title: "Done", tone: "ok" },
];
```

## Step 2: Enforce workflow rules with `canDrop`

`DropZoneContainer` calls `canDrop` before highlighting a target column or allowing a drop. For example, you can prevent moving a task directly from `backlog` to `done` so every task passes through active work or review first.

```tsx
export function KanbanBoard() {
  const [tasks, setTasks] = useState<TaskCard[]>(INITIAL_TASKS);
  const [lastMove, setLastMove] = useState<string>("Drag any card between columns.");

  const canDrop = ({ item, toZone }: DropZoneItemEventArgs<TaskCard, ColumnStatus>) => {
    if (item.status === "backlog" && toZone.value === "done") {
      return false;
    }
    return true;
  };

  const handleDrop = ({ item, fromZone, toZone }: DropZoneItemEventArgs<TaskCard, ColumnStatus>) => {
    if (fromZone.value === toZone.value || !toZone.value) return;
    const nextStatus = toZone.value;
    setTasks((prev) =>
      prev.map((task) => (task.id === item.id ? { ...task, status: nextStatus } : task)),
    );
    setLastMove(`Moved "${item.title}" from ${fromZone.value} to ${nextStatus}.`);
  };

  const moveTask = (task: TaskCard, nextStatus: ColumnStatus) => {
    if (task.status === nextStatus) return;
    if (!canDrop({ item: task, fromZone: { value: task.status }, toZone: { value: nextStatus } })) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)),
    );
    setLastMove(`Moved "${task.title}" from ${task.status} to ${nextStatus}.`);
  };
```

## Step 3: Render `DropZoneContainer` and `DropZone` columns

Pass `data`, `itemSelector`, `getItemKey`, and `renderItem` to `DropZoneContainer`. Inside it, render one `DropZone` per column using a responsive CSS grid. Each `DropZone` receives its `value`, `tone`, optional `footer`, and `emptyContent`.

```tsx
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Text as="h1" variant="h4">Release Kanban</Text>
        <Text variant="body2" muted>{lastMove}</Text>
      </Stack>

      <DropZoneContainer<TaskCard, ColumnStatus>
        data={tasks}
        getItemKey={(task) => task.id}
        itemSelector={(task, zone) => task.status === zone}
        canDrop={canDrop}
        onDrop={handleDrop}
        renderItem={(task) => (
          <Stack gap={6}>
            <Text variant="body2" as="div">
              <strong>{task.title}</strong>
            </Text>
            <Stack orientation="horizontal" justify="space-between" align="center" gap={8}>
              <Text variant="caption" muted>
                {task.assignee}
              </Text>
              <Badge severity={task.priority === "high" ? "danger" : "base"} shade="lighter" pill>
                {task.priority}
              </Badge>
            </Stack>
            <Stack orientation="horizontal" gap={4} wrap>
              {COLUMNS.filter((col) => col.value !== task.status).map((col) => (
                <Button
                  key={col.value}
                  size="sm"
                  variant="secondary"
                  disabled={!canDrop({ item: task, fromZone: { value: task.status }, toZone: { value: col.value } })}
                  onClick={() => moveTask(task, col.value)}
                >
                  Move to {col.title}
                </Button>
              ))}
            </Stack>
          </Stack>
        )}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "var(--ui-space-4)",
          }}
        >
          {COLUMNS.map((col) => {
            const count = tasks.filter((t) => t.status === col.value).length;
            return (
              <DropZone
                key={col.value}
                value={col.value}
                tone={col.tone}
                footer={
                  <Text variant="caption" muted>
                    {col.title} ({count})
                  </Text>
                }
                emptyContent={
                  <Text variant="caption" muted>
                    Drop a card into {col.title}
                  </Text>
                }
              />
            );
          })}
        </div>
      </DropZoneContainer>
    </Stack>
  );
}
```

## Step 4: Test the workflow rule

1. Drag **"Audit token contrast in dark mode"** from **Backlog** to **In Progress** — the column highlights and accepts the drop.
2. Try dragging **"Document DataFilter operators"** directly from **Backlog** to **Done** — `canDrop` returns `false`, blocking the move.
3. Drag a card out of **In Review** so the column becomes empty — `emptyContent` renders cleanly inside the drop target.

## What you built

- A 4-column drag-and-drop board powered by **`DropZoneContainer`** and **`DropZone`**.
- Semantic column tones (`neutral`, `info`, `warn`, `ok`) driven by `--ui-*` tokens.
- Declarative transition validation via `canDrop` and state updates via `onDrop`.
- Move-to buttons inside `renderItem` give touch and keyboard users an equivalent path that respects the same `canDrop` rules; `DropZone` cards themselves are HTML5 draggable list items without built-in touch or keyboard handlers.

## Next steps

- Learn how to customize light/dark surfaces and brand tokens in [Theming and dark mode](../how-to/theming-and-dark-mode.md).
- Need file drag-and-drop instead of card boards? Pass `onDropFiles` to a standalone `DropZone` outside a `DropZoneContainer`.
