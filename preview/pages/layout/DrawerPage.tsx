import { useState } from "react";
import { Breadcrumb, Button, Drawer, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DrawerPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Drawer", icon: "dock_to_right" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Drawer
        </Text>
      </Stack>
      <Stack gap={16}>
        <DemoSection>
          <Stack orientation="horizontal" gap={8}>
            <Button variant="filled" severity="primary" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
          </Stack>
        </DemoSection>

        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Tunnel Inspector"
        >
          <Text variant="body2" muted>
            Slide-over drawer for inspecting tunnel metadata and live sessions.
          </Text>
        </Drawer>
      </Stack>
    </Stack>
  );
}
