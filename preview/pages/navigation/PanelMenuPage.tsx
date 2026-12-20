import { useState } from "react";
import { Breadcrumb, PanelMenu, Server, Settings, Stack, Text } from "../../../src";

export function PanelMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  const [panelActive, setPanelActive] = useState("edges");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "PanelMenu", icon: "list_alt" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          PanelMenu
        </Text>
      </Stack>
          <div style={{ width: 260 }}>
        <PanelMenu
          activeKey={panelActive}
          defaultExpandedKeys={["cluster"]}
          onSelectItem={(item) => {
            setPanelActive(item.key);
            onAction(`PanelMenu: ${item.label}`);
          }}
          items={[
            {
              key: "cluster",
              label: "Cluster",
              icon: <Server size={14} />,
              items: [
                { key: "edges", label: "Edges", badge: 3 },
                { key: "tunnels", label: "Tunnels", badge: 14 },
              ],
            },
            { key: "audit", label: "Audit Log", icon: <Settings size={14} /> },
          ]}
        />
      </div>
    </Stack>
  );
}
