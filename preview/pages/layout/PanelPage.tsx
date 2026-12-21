import { Badge, Breadcrumb, Button, Icon, Panel, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function PanelPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Layout", icon: "grid_view" },
            { label: "Panel", icon: "web_asset" },
          ]}
        />
        <Text as="h1" variant="h2">
          Panel
        </Text>
      </Stack>

      <DemoSection title="Collapsible Panel with Summary" bare>
        <Panel
          header="Edge Cluster Configuration"
          subtitle="ap-south-1 · 3 active nodes"
          icon={<Icon name="dns" size={18} />}
          collapsible
          actions={
            <Button size="sm" onClick={() => onAction("Synced cluster config")}>
              Sync
            </Button>
          }
          summary={
            <Stack orientation="horizontal" gap={8} align="center">
              <Badge severity="success" shade="lighter" pill>Healthy</Badge>
              <Text variant="caption" muted>
                Collapsed summary visible while body is hidden.
              </Text>
            </Stack>
          }
          footer={
            <Text variant="caption" muted>
              Last reconciled 2 minutes ago
            </Text>
          }
        >
          <Text variant="body2" muted>
            Panels provide structured header, subtitle, action, collapsed summary, and footer slots
            for dashboard sections and inspector panes.
          </Text>
        </Panel>
      </DemoSection>
    </Stack>
  );
}
