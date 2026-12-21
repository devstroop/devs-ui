import { Badge, Breadcrumb, Divider, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function StackPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Stack", icon: "view_stream" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Stack
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="horizontal-stack" title="Horizontal Stack">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Badge severity="success" shade="lighter" pill>edge-alpha</Badge>
                <Badge severity="info" shade="lighter" pill>edge-beta</Badge>
                <Badge severity="warning" shade="lighter" pill>edge-gamma</Badge>
                <Badge severity="danger" shade="lighter" pill>edge-delta</Badge>
              </Stack>
            </DemoSection>

            <DemoSection id="vertical-stack-with-divider" title="Vertical Stack with Divider">
              <Stack gap={8}>
                <Text variant="subtitle2">Primary Tunnel</Text>
                <Text variant="body2" muted>TLS 1.3 terminated at edge ingress with automatic ACME renewal.</Text>
                <Divider />
                <Text variant="subtitle2">Failover Policy</Text>
                <Text variant="body2" muted>Automatic drain to nearest healthy PoP within 250ms.</Text>
              </Stack>
            </DemoSection>

            <DemoSection id="space-between-justification" title="Space-Between Justification">
              <Stack orientation="horizontal" justify="space-between" align="center">
                <Text variant="subtitle2">Cluster Version</Text>
                <Text variant="body2" mono muted>v0.4.2</Text>
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={
            [
            { id: "horizontal-stack", label: "Horizontal Stack" },
            { id: "vertical-stack-with-divider", label: "Vertical Stack with Divider" },
            { id: "space-between-justification", label: "Space-Between Justification" },
            ]
          }
        />
      </aside>
    </div>
  );
}
