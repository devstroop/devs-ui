import { Breadcrumb, Scheduler, Stack, Text } from "../../../src";

export function DataSchedulerPage({ onAction }: { onAction: (msg: string) => void }) {
  const now = new Date();

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "Scheduler", icon: "calendar_month" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Scheduler
        </Text>
      </Stack>
      <Scheduler
        initialDate={now}
        onSelectEvent={(ev) => onAction(`Event: ${ev.title}`)}
        events={[
          { id: "e1", title: "Cert rotation", start: now },
          {
            id: "e2",
            title: "Edge maintenance",
            start: new Date(now.getFullYear(), now.getMonth(), Math.min(28, now.getDate() + 2)),
            color: "var(--ui-warn-dot)",
          },
          {
            id: "e3",
            title: "Quarterly audit",
            start: new Date(now.getFullYear(), (now.getMonth() + 2) % 12, 14),
          },
          {
            id: "e4",
            title: "Annual failover drill",
            start: new Date(now.getFullYear(), (now.getMonth() + 5) % 12, 10),
            color: "var(--ui-ok-dot)",
          },
        ]}
      />
    </Stack>
  );
}
