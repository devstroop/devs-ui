import { useState } from "react";
import {
  Breadcrumb,
  Button,
  PanelMenu,
  Stack,
  Text,
  type PanelMenuDisplayStyle,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const STYLES: PanelMenuDisplayStyle[] = ["default", "icon", "stacked"];

export function PanelMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  const [panelActive, setPanelActive] = useState("edges");
  const [displayStyle, setDisplayStyle] = useState<PanelMenuDisplayStyle>("default");
  const [expandedKeys, setExpandedKeys] = useState<string[]>(["cluster"]);

  const items = [
    {
      key: "cluster",
      label: "Cluster",
      icon: "dns",
      items: [
        { key: "edges", label: "Edges", badge: 3 },
        { key: "tunnels", label: "Tunnels", badge: 14 },
      ],
    },
    {
      key: "security",
      label: "Security",
      icon: "shield",
      items: [
        { key: "certs", label: "Certificates" },
        { key: "tokens", label: "API Tokens" },
      ],
    },
    { key: "audit", label: "Audit Log", icon: "settings" },
  ];

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "PanelMenu", icon: "list_alt" },
          ]}
        />
        <Text as="h1" variant="h2">
          PanelMenu
        </Text>
      </Stack>

      <DemoSection title="Display Style Switcher (Default, Icon, Stacked Rail)">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={6}>
            {STYLES.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={displayStyle === s ? "filled" : "outlined"}
                severity={displayStyle === s ? "primary" : undefined}
                onClick={() => setDisplayStyle(s)}
              >
                {s}
              </Button>
            ))}
          </Stack>
          <div style={{ width: displayStyle === "default" ? 260 : "auto" }}>
            <PanelMenu
              ariaLabel="Primary sidebar"
              displayStyle={displayStyle}
              showArrow={displayStyle === "default"}
              activeKey={panelActive}
              defaultExpandedKeys={["cluster"]}
              renderMode="keepMounted"
              onSelectItem={(item) => {
                setPanelActive(item.key);
                onAction(`PanelMenu: ${item.label}`);
              }}
              items={items}
            />
          </div>
        </Stack>
      </DemoSection>

      <DemoSection title="Programmatic Expansion & Single-Expand Mode">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8}>
            <Button size="sm" onClick={() => setExpandedKeys(["cluster", "security"])}>
              Expand All
            </Button>
            <Button size="sm" onClick={() => setExpandedKeys([])}>
              Collapse All
            </Button>
          </Stack>
          <div style={{ width: 260 }}>
            <PanelMenu
              ariaLabel="Controlled sidebar"
              multiple={false}
              expandedKeys={expandedKeys}
              onExpandedKeysChange={setExpandedKeys}
              activeKey={panelActive}
              onSelectItem={(item) => {
                setPanelActive(item.key);
                onAction(`Controlled: ${item.label}`);
              }}
              items={items}
            />
          </div>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
