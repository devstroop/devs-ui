import { Breadcrumb, Spider, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const AXES = ["Throughput", "Latency", "Reliability", "Security", "DX", "Footprint"];
const SERIES = [
  { name: "Devstroop v0.4", values: [92, 88, 95, 90, 94, 96] },
  { name: "Legacy Gateway", values: [68, 62, 80, 74, 60, 55] },
];

export function SpiderPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Spider", icon: "radar" },
          ]}
        />
        <Text as="h1" variant="h2">
          Spider
        </Text>
      </Stack>

      <DemoSection title="Multi-Axis Radar Comparison">
        <Spider axes={AXES} series={SERIES} maxValue={100} size={320} />
      </DemoSection>
    </Stack>
  );
}
