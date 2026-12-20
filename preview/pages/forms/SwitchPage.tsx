import { useState } from "react";
import { Breadcrumb, Stack, Switch, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SwitchPage() {
  const [enabled, setEnabled] = useState(true);
  const [drain, setDrain] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Switch", icon: "toggle_off" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Switch
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={20} wrap>
          <Switch checked={enabled} onChange={setEnabled} label="Active" />
          <Switch checked={drain} onChange={setDrain} label="Drain traffic" />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
