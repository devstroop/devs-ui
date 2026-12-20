import { Breadcrumb, Stack, Steps, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function StepsPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Steps", icon: "checklist" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Steps
        </Text>
      </Stack>
      <DemoSection>
        <Steps
          onFinish={() => onAction("Steps finished")}
          steps={[
            { id: "s1", label: "Create Tunnel", description: "Name & tenant", content: "Step 1: Choose tunnel name and target tenant." },
            { id: "s2", label: "Configure Route", description: "Hostname & service", content: "Step 2: Map public hostname to local origin." },
            { id: "s3", label: "Deploy", description: "Push snapshot", content: "Step 3: Review and push EdgeSnapshot." },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
