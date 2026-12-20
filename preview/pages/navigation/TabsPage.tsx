import { useState } from "react";
import { Breadcrumb, Stack, Tabs, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TabsPage({ onAction }: { onAction: (msg: string) => void }) {
  const [tab, setTab] = useState("overview");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Tabs", icon: "tab" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Tabs
        </Text>
      </Stack>
      <DemoSection>
        <Stack gap={12}>
          <Tabs
            tabs={[
              { id: "overview", label: "Overview" },
              { id: "routes", label: "Routes" },
              { id: "logs", label: "Logs" },
            ]}
            activeId={tab}
            onChange={(id) => {
              setTab(id);
              onAction(`Tab: ${id}`);
            }}
          />
          <Text variant="body2" muted>
            Active tab: <strong>{tab}</strong>
          </Text>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
