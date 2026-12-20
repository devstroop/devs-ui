import { Breadcrumb, ProgressBar, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ProgressBarPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "ProgressBar", icon: "linear_scale" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ProgressBar
        </Text>
      </Stack>
      <DemoSection>
        <Stack gap={16}>
          <ProgressBar value={68} showValue />
          <ProgressBar value={35} height={6} />
          <ProgressBar value={100} showValue />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
