import { Breadcrumb, ProgressBarCircular, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ProgressBarCircularPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "ProgressBarCircular", icon: "progress_activity" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ProgressBarCircular
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={20} align="center" wrap>
          <ProgressBarCircular value={74} showValue />
          <ProgressBarCircular value={35} size={48} strokeWidth={4} />
          <ProgressBarCircular indeterminate size={40} strokeWidth={4} />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
