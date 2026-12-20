import { useState } from "react";
import { Breadcrumb, Refresh, Stack, Text, ToggleButton } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ToggleButtonPage() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [compact, setCompact] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "ToggleButton", icon: "toggle_on" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ToggleButton
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={12} wrap>
          <ToggleButton pressed={autoRefresh} onPressedChange={setAutoRefresh}>
            <Refresh size={13} /> Auto-refresh
          </ToggleButton>
          <ToggleButton size="sm" pressed={compact} onPressedChange={setCompact}>
            Compact mode
          </ToggleButton>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
