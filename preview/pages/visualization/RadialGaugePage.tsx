import { Breadcrumb, RadialGauge, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function RadialGaugePage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Visualization", icon: "monitoring" },
              { label: "RadialGauge", icon: "donut_large" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          RadialGauge
        </Text>
      </Stack>
      <DemoSection>
        <RadialGauge
          value={64}
          unit="ms"
          max={200}
          label="p95 Latency"
          ranges={[
            { from: 0, to: 80, color: "var(--ui-ok-dot)" },
            { from: 80, to: 140, color: "var(--ui-warn-dot)" },
            { from: 140, to: 200, color: "var(--ui-err-dot)" },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
