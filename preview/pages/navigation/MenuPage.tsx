import { Badge, Breadcrumb, NavMenu, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function MenuPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "Menu", icon: "menu" },
          ]}
        />
        <Text as="h1" variant="h2">
          Menu
        </Text>
      </Stack>

      <DemoSection title="Multi-level Submenus, Dividers & Custom Template">
        <NavMenu
          activeKey="edges"
          onSelectItem={(item) => onAction(`NavMenu: ${item.label ?? item.key}`)}
          items={[
            { key: "overview", label: "Overview", icon: "language" },
            {
              key: "edges",
              label: "Infrastructure",
              icon: "dns",
              items: [
                {
                  key: "pops",
                  label: "Edge PoPs",
                  icon: "public",
                  items: [
                    { key: "us-east", label: "US East", badge: 2 },
                    { key: "eu-west", label: "EU West", badge: 1 },
                  ],
                },
                { key: "sep-1", divider: true },
                { key: "origins", label: "Origins", icon: "hub", badge: 12 },
                {
                  key: "beta",
                  label: "Beta Lab",
                  template: (
                    <Stack orientation="horizontal" gap={6} align="center">
                      <span>Beta Lab</span>
                      <Badge severity="info">New</Badge>
                    </Stack>
                  ),
                },
              ],
            },
            { key: "settings", label: "Settings", icon: "settings" },
          ]}
        />
      </DemoSection>

      <DemoSection title="Responsive Header Menu">
        <NavMenu
          responsive
          menuLabel="Navigation"
          onSelectItem={(item) => onAction(`Header Menu: ${item.label}`)}
          items={[
            { key: "home", label: "Home", icon: "home" },
            {
              key: "docs",
              label: "Docs",
              icon: "menu_book",
              items: [
                { key: "guides", label: "Guides" },
                { key: "api", label: "API Reference" },
              ],
            },
            { key: "status", label: "Status", icon: "monitoring" },
          ]}
        />
      </DemoSection>

      <DemoSection title="Flyout Mode (Hover Cascading)">
        <div style={{ width: 220 }}>
          <NavMenu
            flyout
            trigger="hover"
            onSelectItem={(item) => onAction(`Flyout: ${item.label}`)}
            items={[
              { key: "dash", label: "Dashboard", icon: "dashboard" },
              {
                key: "export",
                label: "Export",
                icon: "download",
                items: [
                  { key: "csv", label: "CSV" },
                  { key: "json", label: "JSON" },
                ],
              },
            ]}
          />
        </div>
      </DemoSection>
    </Stack>
  );
}
