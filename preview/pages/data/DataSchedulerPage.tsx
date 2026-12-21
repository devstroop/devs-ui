import { useState } from "react";
import {
  Breadcrumb,
  Button,
  Dialog,
  Scheduler,
  Stack,
  Text,
  TextBox,
  type SchedulerEvent,
  type SchedulerResource,
} from "../../../src";

const RESOURCES: SchedulerResource[] = [
  { id: "r-edge", label: "Edge Fleet", color: "var(--ui-brand)" },
  { id: "r-sec", label: "Security Ops", color: "var(--ui-err-dot)" },
  { id: "r-net", label: "Network Core", color: "var(--ui-ok-dot)" },
];

export function DataSchedulerPage({ onAction }: { onAction: (msg: string) => void }) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  const [events, setEvents] = useState<SchedulerEvent[]>([
    {
      id: "e1",
      title: "Global Release Freeze",
      start: new Date(y, m, d, 0, 0),
      end: new Date(y, m, d, 23, 59),
      allDay: true,
      resourceId: "r-edge",
      color: "var(--ui-info-dot)",
    },
    {
      id: "e2",
      title: "Cert rotation",
      start: new Date(y, m, d, 10, 0),
      end: new Date(y, m, d, 11, 30),
      resourceId: "r-sec",
    },
    {
      id: "e3",
      title: "Edge maintenance",
      start: new Date(y, m, Math.min(28, d + 1), 14, 0),
      end: new Date(y, m, Math.min(28, d + 1), 16, 0),
      resourceId: "r-edge",
      color: "var(--ui-warn-dot)",
    },
    {
      id: "e4",
      title: "Incident review",
      start: new Date(y, m, d, 13, 0),
      end: new Date(y, m, d, 14, 0),
      resourceId: "r-sec",
      color: "var(--ui-err-dot)",
    },
    {
      id: "e5",
      title: "BGP peering sync",
      start: new Date(y, m, d, 15, 0),
      end: new Date(y, m, d, 16, 0),
      resourceId: "r-net",
      color: "var(--ui-ok-dot)",
    },
    {
      id: "e6",
      title: "DNS failover drill",
      start: new Date(y, m, d, 17, 0),
      end: new Date(y, m, d, 18, 0),
      resourceId: "r-net",
    },
  ]);

  const [editing, setEditing] = useState<SchedulerEvent | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const openEdit = (ev: SchedulerEvent) => {
    setEditing(ev);
    setDraftTitle(ev.title);
  };

  const handleSave = () => {
    if (!editing || !draftTitle.trim()) return;
    setEvents((prev) =>
      prev.some((e) => e.id === editing.id)
        ? prev.map((e) => (e.id === editing.id ? { ...e, title: draftTitle.trim() } : e))
        : [...prev, { ...editing, title: draftTitle.trim() }],
    );
    onAction(`Saved event "${draftTitle.trim()}"`);
    setEditing(null);
  };

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Scheduler", icon: "calendar_month" },
          ]}
        />
        <Text as="h1" variant="h2">
          Scheduler
        </Text>
      </Stack>

      <Text as="p" variant="caption" muted>
        Switch between Year, Month, Week, 3-Day, Day, Agenda, and Resource Timeline views. Click any slot to create an event, click an event to edit, or drag events across days and time slots.
      </Text>

      <Scheduler
        initialDate={now}
        defaultView="month"
        events={events}
        resources={RESOURCES}
        multiDayCount={3}
        allowMove
        allowResize
        maxEventsPerCell={3}
        onSelectEvent={(ev) => openEdit(ev)}
        onSlotSelect={(start, end) => {
          openEdit({
            id: `ev-${Date.now()}`,
            title: "New maintenance window",
            start,
            end,
          });
        }}
        onEventMove={(ev, nextStart, nextEnd) => {
          setEvents((prev) =>
            prev.map((item) =>
              item.id === ev.id ? { ...item, start: nextStart, end: nextEnd } : item,
            ),
          );
          onAction(`Moved "${ev.title}" to ${nextStart.toLocaleString()}`);
        }}
        onEventResize={(ev, nextEnd) => {
          setEvents((prev) =>
            prev.map((item) => (item.id === ev.id ? { ...item, end: nextEnd } : item)),
          );
          onAction(`Resized "${ev.title}" to end at ${nextEnd.toLocaleTimeString()}`);
        }}
      />

      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={
          editing && events.some((e) => e.id === editing.id) ? "Edit Event" : "Create Event"
        }
        footer={
          <Stack orientation="horizontal" gap={8} justify="end">
            {editing && events.some((e) => e.id === editing.id) ? (
              <Button
                severity="danger"
                variant="outlined"
                onClick={() => {
                  setEvents((prev) => prev.filter((e) => e.id !== editing.id));
                  onAction(`Deleted "${editing.title}"`);
                  setEditing(null);
                }}
              >
                Delete
              </Button>
            ) : null}
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="filled" severity="primary" onClick={handleSave}>
              Save
            </Button>
          </Stack>
        }
      >
        <Stack gap={12}>
          <TextBox
            value={draftTitle}
            onChange={setDraftTitle}
            placeholder="Event title"
            aria-label="Event title"
          />
          {editing ? (
            <Text as="p" variant="caption" muted>
              {editing.allDay
                ? `All day on ${editing.start.toLocaleDateString()}`
                : `${editing.start.toLocaleString()} – ${(editing.end ?? editing.start).toLocaleTimeString()}`}
            </Text>
          ) : null}
        </Stack>
      </Dialog>
    </Stack>
  );
}
