import {
  Breadcrumb,
  NavMenu,
  Stack,
  Text,
  Icon,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function MenuPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Menu", icon: "menu" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Menu
        </Text>
      </Stack>
      <DemoSection>
        <NavMenu
          activeKey="edges"
          onSelectItem={(item) => onAction(`NavMenu: ${item.label}`)}
          items={[
            { key: "overview", label: "Overview", icon: <Icon name="language" size={14} /> },
            {
              key: "edges",
              label: "Infrastructure",
              icon: <Icon name="dns" size={14} />,
              items: [
                { key: "pops", label: "Edge PoPs", badge: 3 },
                { key: "origins", label: "Origins", badge: 12 },
              ],
            },
            { key: "settings", label: "Settings", icon: <Icon name="settings" size={14} /> },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
