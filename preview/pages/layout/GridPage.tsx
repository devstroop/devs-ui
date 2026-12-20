import {
  Breadcrumb,
  Card,
  Column,
  Row,
  Stack,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function GridPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Grid", icon: "view_column" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Grid
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="12-column-row-column" title="12-Column Row & Column" bare>
              <Stack gap={12}>
                <Row gap={12}>
                  <Column span={4}>
                    <Card title="Span 4">
                      <Text variant="body2" muted>Edge Ingress</Text>
                    </Card>
                  </Column>
                  <Column span={4}>
                    <Card title="Span 4">
                      <Text variant="body2" muted>Control Plane</Text>
                    </Card>
                  </Column>
                  <Column span={4}>
                    <Card title="Span 4">
                      <Text variant="body2" muted>Origin Agent</Text>
                    </Card>
                  </Column>
                </Row>
                <Row gap={12}>
                  <Column span={3}>
                    <Card title="Span 3">
                      <Text variant="body2" muted>Sidebar</Text>
                    </Card>
                  </Column>
                  <Column span={6}>
                    <Card title="Span 6">
                      <Text variant="body2" muted>Primary Workspace</Text>
                    </Card>
                  </Column>
                  <Column span={3}>
                    <Card title="Span 3">
                      <Text variant="body2" muted>Inspector</Text>
                    </Card>
                  </Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection id="responsive-auto-fit-row" title="Responsive Auto-Fit Row" bare>
              <Row minColumnWidth={200} gap={12}>
                <Card title="ap-south">
                  <Text variant="body2" muted>Mumbai PoP</Text>
                </Card>
                <Card title="eu-west">
                  <Text variant="body2" muted>Frankfurt PoP</Text>
                </Card>
                <Card title="us-east">
                  <Text variant="body2" muted>Virginia PoP</Text>
                </Card>
              </Row>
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
            { id: "12-column-row-column", label: "12-Column Row & Column" },
            { id: "responsive-auto-fit-row", label: "Responsive Auto-Fit Row" },
            ]
          }
        />
      </aside>
    </div>
  );
}
