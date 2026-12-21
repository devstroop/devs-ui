import { useState } from "react";
import { Breadcrumb, CheckBox, Stack, Text, Timeline, type TimelineItem } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const DEPLOY_ITEMS: TimelineItem[] = [
  {
    id: "t1",
    title: "ACME cert issued",
    opposite: "10:12 UTC",
    tone: "ok",
    icon: "verified",
    description: "*.app.devstroop.com renewed automatically.",
  },
  {
    id: "t2",
    title: "Latency spike on pop-2",
    opposite: "10:18 UTC",
    tone: "warn",
    icon: "warning",
    description: "p95 reached 142ms; autoscaler added 2 edge nodes.",
  },
  {
    id: "t3",
    title: "Snapshot v42 synced",
    opposite: "10:21 UTC",
    tone: "info",
    icon: "sync",
    description: "All 14 regions converged with zero dropped connections.",
  },
  {
    id: "t4",
    title: "Canary promoted",
    opposite: "10:29 UTC",
    tone: "ok",
    icon: "rocket_launch",
    description: "100% traffic shifted to release 1.8.0.",
  },
];

export function TimelinePage() {
  const [reverse, setReverse] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Timeline", icon: "timeline" },
          ]}
        />
        <Text as="h1" variant="h2">
          Timeline
        </Text>
      </Stack>

      <DemoSection title="Alternating Center Rail with Opposite Slot, Icons & Reverse">
        <Stack gap={12}>
          <CheckBox checked={reverse} onChange={setReverse} label="Reverse chronological order" />
          <Timeline
            items={DEPLOY_ITEMS}
            linePosition="center"
            reverse={reverse}
            pointSize="lg"
            pointShadow
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Outlined Points & Horizontal Orientation">
        <Timeline
          items={DEPLOY_ITEMS}
          orientation="horizontal"
          pointVariant="outlined"
          pointSize="md"
        />
      </DemoSection>
    </Stack>
  );
}
