import { ArcGauge, Breadcrumb, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ArcGaugePage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Visualization", icon: "monitoring" },
              { label: "ArcGauge", icon: "speed" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ArcGauge
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={32} wrap align="center">
          <ArcGauge value={72} unit="%" label="CPU Load" />
          <ArcGauge value={44} unit="%" label="Memory" />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
