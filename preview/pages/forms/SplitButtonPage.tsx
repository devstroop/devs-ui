import { Breadcrumb, SplitButton, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SplitButtonPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "SplitButton", icon: "arrow_drop_down_circle" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          SplitButton
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={12} wrap>
          <SplitButton
            label="Deploy"
            variant="primary"
            onClick={() => onAction("Deploy")}
            items={[
              { key: "canary", label: "Canary", onClick: () => onAction("Canary") },
              { key: "rollback", label: "Rollback", variant: "danger", onClick: () => onAction("Rollback") },
            ]}
          />
          <SplitButton
            label="Inspect"
            onClick={() => onAction("Inspect")}
            items={[
              { key: "drain", label: "Drain", onClick: () => onAction("Drain") },
              { key: "rm", label: "Remove", variant: "danger", onClick: () => onAction("Remove") },
            ]}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
