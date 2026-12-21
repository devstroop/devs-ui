import { useState } from "react";
import {
  Breadcrumb,
  CheckBox,
  SelectBar,
  Stack,
  Text,
  Timeline,
  type TimelineAlign,
  type TimelineOrientation,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TimelinePage() {
  const [orientation, setOrientation] = useState<TimelineOrientation>("vertical");
  const [align, setAlign] = useState<TimelineAlign>("left");
  const [showDescriptions, setShowDescriptions] = useState(true);

  const items = [
    {
      id: "t1",
      title: "ACME cert issued",
      timestamp: "10:12 UTC",
      tone: "ok" as const,
      description: showDescriptions ? "*.app.devstroop.com renewed." : undefined,
    },
    {
      id: "t2",
      title: "Latency spike on pop-2",
      timestamp: "10:18 UTC",
      tone: "warn" as const,
      description: showDescriptions ? "p95 reached 142ms." : undefined,
    },
    {
      id: "t3",
      title: "Snapshot v42 synced",
      timestamp: "10:21 UTC",
      tone: "info" as const,
      description: showDescriptions ? "All 6 edge nodes converged." : undefined,
    },
    {
      id: "t4",
      title: "Rollback check failed",
      timestamp: "10:26 UTC",
      tone: "err" as const,
      description: showDescriptions ? "Canary health gate aborted promotion." : undefined,
    },
  ];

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

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={orientation}
          onChange={(v) => setOrientation(v as TimelineOrientation)}
          options={[
            { value: "vertical", label: "Vertical" },
            { value: "horizontal", label: "Horizontal" },
          ]}
        />
        <SelectBar
          value={align}
          onChange={(v) => setAlign(v as TimelineAlign)}
          options={[
            { value: "left", label: "Left" },
            { value: "right", label: "Right" },
            { value: "alternate", label: "Alternate" },
          ]}
        />
        <CheckBox
          checked={showDescriptions}
          onChange={setShowDescriptions}
          label="Show descriptions"
        />
      </div>

      <DemoSection>
        <Timeline items={items} orientation={orientation} align={align} />
      </DemoSection>
    </Stack>
  );
}
