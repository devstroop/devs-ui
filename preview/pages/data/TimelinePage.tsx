import { Breadcrumb, Stack, Text, Timeline } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TimelinePage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Visualization", icon: "monitoring" },
              { label: "Timeline", icon: "timeline" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Timeline
        </Text>
      </Stack>
      <DemoSection>
        <Timeline
          items={[
            { id: "t1", title: "ACME cert issued", timestamp: "10:12 UTC", tone: "ok", description: "*.app.devstroop.com renewed." },
            { id: "t2", title: "Latency spike on pop-2", timestamp: "10:18 UTC", tone: "warn", description: "p95 reached 142ms." },
            { id: "t3", title: "Snapshot v42 synced", timestamp: "10:21 UTC", tone: "info" },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
