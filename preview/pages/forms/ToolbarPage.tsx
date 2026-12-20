import { useState } from "react";
import {
  Breadcrumb,
  Button,
  ButtonGroup,
  Refresh,
  Stack,
  Text,
  ToggleButton,
  Toolbar,
  ToolbarSeparator,
  ToolbarSpacer,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ToolbarPage({ onAction }: { onAction: (msg: string) => void }) {
  const [autoRefresh, setAutoRefresh] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Toolbar", icon: "build" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Toolbar
        </Text>
      </Stack>
      <DemoSection>
        <Toolbar>
          <ButtonGroup>
            <Button onClick={() => onAction("Start")}>Start</Button>
            <Button variant="primary" onClick={() => onAction("Sync")}>Sync</Button>
          </ButtonGroup>
          <ToolbarSeparator />
          <ToggleButton pressed={autoRefresh} onPressedChange={setAutoRefresh}>
            <Refresh size={13} /> Auto-refresh
          </ToggleButton>
          <ToolbarSpacer />
          <Button variant="danger" onClick={() => onAction("Reset")}>Reset</Button>
        </Toolbar>
      </DemoSection>
    </Stack>
  );
}
