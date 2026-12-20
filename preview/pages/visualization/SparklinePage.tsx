import { Breadcrumb, Sparkline, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SparklinePage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Visualization", icon: "monitoring" },
              { label: "Sparkline", icon: "show_chart" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Sparkline
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={24} wrap align="center">
          <Sparkline type="line" data={[12, 18, 15, 24, 21, 30, 28]} />
          <Sparkline type="area" data={[40, 35, 52, 48, 61, 55, 70]} color="var(--ui-ok-dot)" />
          <Sparkline type="bar" data={[8, 14, 11, 19, 25, 17, 22]} color="var(--ui-warn-dot)" />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
