import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Chip,
  DropZone,
  DropZoneContainer,
  Icon,
  Stack,
  Text,
  Toc,
  type DropZoneItemEventArgs,
  type DropZoneItemRenderEventArgs,
  type DropZoneRef,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

enum TaskStatus {
  NotStarted = 0,
  Started = 1,
  Completed = 2,
  Deleted = 3,
}

interface DemoTask {
  id: number;
  name: string;
  status: TaskStatus;
}

interface DroppedFileInfo {
  name: string;
  size: number;
}

function createInitialTasks(): DemoTask[] {
  return Array.from({ length: 5 }, (_, i) => ({
    id: i,
    name: `Task ${i}`,
    status: i < 3 ? TaskStatus.NotStarted : TaskStatus.Started,
  }));
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.NotStarted]: "Not started",
  [TaskStatus.Started]: "Started",
  [TaskStatus.Completed]: "Completed",
  [TaskStatus.Deleted]: "Deleted",
};

function selectTask(item: DemoTask, zone: DropZoneRef<TaskStatus>) {
  return item.status === zone.value && item.status !== TaskStatus.Deleted;
}

function canDropTask(req: DropZoneItemEventArgs<DemoTask, TaskStatus>) {
  if (!req.toZone) return false;
  return (
    req.fromZone.value === req.toZone.value ||
    req.toZone.value === TaskStatus.Deleted ||
    Math.abs(req.item.status - req.toZone.value) === 1
  );
}

function applyTaskDrop(
  prev: DemoTask[],
  args: DropZoneItemEventArgs<DemoTask, TaskStatus>,
): DemoTask[] {
  if (!args.toZone) return prev;
  const nextStatus = args.toZone.value;
  let updated = prev.map((t) =>
    t.id === args.item.id ? { ...t, status: nextStatus } : t,
  );

  if (args.toItem && args.toItem.id !== args.item.id) {
    const moved = updated.find((t) => t.id === args.item.id);
    if (moved) {
      updated = updated.filter((t) => t.id !== args.item.id);
      const targetIdx = updated.findIndex((t) => t.id === args.toItem!.id);
      if (targetIdx >= 0) {
        const insertAt = args.insertPosition === "after" ? targetIdx + 1 : targetIdx;
        updated.splice(insertAt, 0, moved);
      } else {
        updated.push(moved);
      }
    }
  }
  return updated;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DropZonePage({ onAction }: { onAction: (msg: string) => void }) {
  const [kanbanTasks, setKanbanTasks] = useState<DemoTask[]>(createInitialTasks);
  const [styledTasks, setStyledTasks] = useState<DemoTask[]>(createInitialTasks);
  const [footerTasks, setFooterTasks] = useState<DemoTask[]>(createInitialTasks);
  const nextFooterTaskIdRef = useRef(5);
  const [activeStyledDrag, setActiveStyledDrag] = useState<DemoTask | null>(null);
  const [droppedFiles, setDroppedFiles] = useState<DroppedFileInfo[]>([]);

  const renderTaskCard = (item: DemoTask, lockTask2: boolean) => {
    const isLocked = lockTask2 && item.id === 2;
    return (
      <>
        <span>{item.name}</span>
        <Icon
          name={isLocked ? "lock" : "drag_indicator"}
          size={16}
          variant="muted"
        />
      </>
    );
  };

  const configureLockedItem = (args: DropZoneItemRenderEventArgs<DemoTask, TaskStatus>) => ({
    draggable: args.item.id !== 2,
    className:
      args.item.id === 2
        ? "ui-preview-dz-card ui-preview-dz-card--locked"
        : "ui-preview-dz-card",
    visible: args.item.status !== TaskStatus.Deleted,
  });

  const configureAllDraggable = (args: DropZoneItemRenderEventArgs<DemoTask, TaskStatus>) => ({
    className: "ui-preview-dz-card",
    visible: args.item.status !== TaskStatus.Deleted,
  });

  const handleDrop = (
    setter: Dispatch<SetStateAction<DemoTask[]>>,
    args: DropZoneItemEventArgs<DemoTask, TaskStatus>,
  ) => {
    setter((prev) => applyTaskDrop(prev, args));
    if (args.toZone) {
      if (args.fromZone.value === args.toZone.value) {
        const pos = args.insertPosition ? ` (${args.insertPosition} ${args.toItem?.name})` : "";
        onAction(`Reordered ${args.item.name} in ${STATUS_LABELS[args.toZone.value]}${pos}`);
      } else {
        onAction(`Moved ${args.item.name} to ${STATUS_LABELS[args.toZone.value]}`);
      }
    }
  };

  const addFooterTask = () => {
    const nextId = nextFooterTaskIdRef.current++;
    setFooterTasks((prev) => [
      ...prev,
      { id: nextId, name: `Task ${nextId}`, status: TaskStatus.NotStarted },
    ]);
    onAction(`Added Task ${nextId}`);
  };

  const styledDragHint = activeStyledDrag
    ? `Dragging ${activeStyledDrag.name} (${STATUS_LABELS[activeStyledDrag.status]}) — adjacent columns and Delete accept drops; non-adjacent columns show .ui-no-drop.`
    : "Drag any task over another column to preview .ui-can-drop vs. .ui-no-drop feedback.";

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "DropZone", icon: "drag_indicator" },
              ]}
            />
            <Text as="h1" variant="h2">
              DropZone
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="dropzone-kanban"
              title="Kanban & Reordering"
              description="Drag tasks to adjacent zones, drop above or below another card to reorder, or drop into Deleted. Moving directly between Not started and Completed is disallowed via canDrop, and Task 2 is locked via itemRender."
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    setKanbanTasks(createInitialTasks());
                    onAction("Reset Kanban board");
                  }}
                >
                  Reset
                </Button>
              }
            >
              <DropZoneContainer
                data={kanbanTasks}
                itemSelector={selectTask}
                itemRender={configureLockedItem}
                canDrop={canDropTask}
                onDrop={(args) => handleDrop(setKanbanTasks, args)}
                renderItem={(item) => renderTaskCard(item, true)}
              >
                <div className="ui-preview-dz-board">
                  <DropZone
                    value={TaskStatus.NotStarted}
                    tone="warn"
                    className="ui-preview-dz-zone"
                    emptyContent="No pending tasks"
                  >
                    <Stack orientation="horizontal" align="center" justify="space-between">
                      <Text variant="subtitle2">Not started</Text>
                      <Badge severity="warning" shade="lighter" pill>
                        {kanbanTasks.filter((t) => t.status === TaskStatus.NotStarted).length}
                      </Badge>
                    </Stack>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Started}
                    tone="info"
                    className="ui-preview-dz-zone"
                    emptyContent="No active tasks"
                  >
                    <Stack orientation="horizontal" align="center" justify="space-between">
                      <Text variant="subtitle2">Started</Text>
                      <Badge severity="info" shade="lighter" pill>
                        {kanbanTasks.filter((t) => t.status === TaskStatus.Started).length}
                      </Badge>
                    </Stack>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Completed}
                    tone="ok"
                    className="ui-preview-dz-zone"
                    emptyContent="No completed tasks"
                  >
                    <Stack orientation="horizontal" align="center" justify="space-between">
                      <Text variant="subtitle2">Completed</Text>
                      <Badge severity="success" shade="lighter" pill>
                        {kanbanTasks.filter((t) => t.status === TaskStatus.Completed).length}
                      </Badge>
                    </Stack>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Deleted}
                    tone="err"
                    className="ui-preview-dz-zone"
                    emptyContent="Drop here to delete"
                  >
                    <Stack orientation="horizontal" align="center" justify="space-between">
                      <Text variant="subtitle2">Delete</Text>
                      <Icon name="delete" size={16} variant="err" />
                    </Stack>
                  </DropZone>
                </div>
              </DropZoneContainer>
            </DemoSection>

            <DemoSection
              id="dropzone-styles"
              title="Can-Drop & No-Drop Styles"
              description={styledDragHint}
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    setStyledTasks(createInitialTasks());
                    onAction("Reset styled board");
                  }}
                >
                  Reset
                </Button>
              }
            >
              <DropZoneContainer
                data={styledTasks}
                itemSelector={selectTask}
                itemRender={configureAllDraggable}
                canDrop={canDropTask}
                onDragStart={(args) => setActiveStyledDrag(args.item)}
                onDragEnd={() => setActiveStyledDrag(null)}
                onDrop={(args) => {
                  setActiveStyledDrag(null);
                  handleDrop(setStyledTasks, args);
                }}
                renderItem={(item) => renderTaskCard(item, false)}
              >
                <div className="ui-preview-dz-board">
                  <DropZone
                    value={TaskStatus.NotStarted}
                    tone="neutral"
                    className="ui-preview-dz-zone"
                    emptyContent="Empty"
                  >
                    <Text variant="subtitle2">Not started</Text>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Started}
                    tone="neutral"
                    className="ui-preview-dz-zone"
                    emptyContent="Empty"
                  >
                    <Text variant="subtitle2">Started</Text>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Completed}
                    tone="neutral"
                    className="ui-preview-dz-zone"
                    emptyContent="Empty"
                  >
                    <Text variant="subtitle2">Completed</Text>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Deleted}
                    tone="err"
                    className="ui-preview-dz-zone"
                    emptyContent="Drop here to delete"
                  >
                    <Text variant="subtitle2">Delete</Text>
                  </DropZone>
                </div>
              </DropZoneContainer>
            </DemoSection>

            <DemoSection
              id="dropzone-footer"
              title="Footer Template per DropZone"
              description="Use the footer prop on a DropZone to render actions or summary controls below its draggable items."
              action={
                <Button
                  size="sm"
                  onClick={() => {
                    nextFooterTaskIdRef.current = 5;
                    setFooterTasks(createInitialTasks());
                    onAction("Reset footer board");
                  }}
                >
                  Reset
                </Button>
              }
            >
              <DropZoneContainer
                data={footerTasks}
                itemSelector={selectTask}
                itemRender={configureLockedItem}
                canDrop={canDropTask}
                onDrop={(args) => handleDrop(setFooterTasks, args)}
                renderItem={(item) => renderTaskCard(item, true)}
              >
                <div className="ui-preview-dz-board">
                  <DropZone
                    value={TaskStatus.NotStarted}
                    tone="warn"
                    className="ui-preview-dz-zone"
                    emptyContent="No pending tasks"
                    footer={
                      <div className="ui-preview-dz-footer">
                        <Button size="sm" variant="filled" severity="primary" onClick={addFooterTask}>
                          <Icon name="add" size={14} />
                          Add Task
                        </Button>
                      </div>
                    }
                  >
                    <Text variant="subtitle2">Not started</Text>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Started}
                    tone="info"
                    className="ui-preview-dz-zone"
                    emptyContent="No active tasks"
                  >
                    <Text variant="subtitle2">Started</Text>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Completed}
                    tone="ok"
                    className="ui-preview-dz-zone"
                    emptyContent="No completed tasks"
                  >
                    <Text variant="subtitle2">Completed</Text>
                  </DropZone>

                  <DropZone
                    value={TaskStatus.Deleted}
                    tone="err"
                    className="ui-preview-dz-zone"
                    emptyContent="Drop here to delete"
                  >
                    <Text variant="subtitle2">Delete</Text>
                  </DropZone>
                </div>
              </DropZoneContainer>
            </DemoSection>

            <DemoSection
              id="dropzone-files"
              title="Standalone File Drop"
              description="Used outside a DropZoneContainer with onDropFiles, DropZone acts as a file-only drop target."
              action={
                droppedFiles.length > 0 ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      setDroppedFiles([]);
                      onAction("Cleared dropped files");
                    }}
                  >
                    Clear
                  </Button>
                ) : undefined
              }
            >
              <Stack gap={12}>
                <DropZone
                  onDropFiles={(files) => {
                    setDroppedFiles((prev) => [
                      ...prev,
                      ...files.map((f) => ({ name: f.name, size: f.size })),
                    ]);
                    onAction(`Dropped ${files.length} file(s)`);
                  }}
                >
                  <Stack align="center" gap={6}>
                    <Icon name="upload_file" size={24} variant="muted" />
                    <Text as="span" variant="body2">
                      Drop configuration files or assets here
                    </Text>
                  </Stack>
                </DropZone>

                {droppedFiles.length > 0 ? (
                  <Stack orientation="horizontal" gap={8} wrap>
                    {droppedFiles.map((file, i) => (
                      <Chip
                        key={`${file.name}-${i}`}
                        label={`${file.name} (${formatBytes(file.size)})`}
                        onRemove={() =>
                          setDroppedFiles((prev) => prev.filter((_, idx) => idx !== i))
                        }
                      />
                    ))}
                  </Stack>
                ) : null}
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "dropzone-kanban", label: "Kanban & Reordering" },
            { id: "dropzone-styles", label: "Can-Drop & No-Drop Styles" },
            { id: "dropzone-footer", label: "Footer Template" },
            { id: "dropzone-files", label: "Standalone File Drop" },
          ]}
        />
      </aside>
    </div>
  );
}
