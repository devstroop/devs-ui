import {
  Badge,
  Breadcrumb,
  Stack,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function BreadcrumbPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Navigation", icon: "alt_route" },
                { label: "Breadcrumb", icon: "chevron_right" },
              ]}
            />
            <Text as="h1" variant="h2">
              Breadcrumb
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="breadcrumb-default" title="Default & Disabled Item">
              <Breadcrumb
                items={[
                  { label: "Control", onClick: () => onAction("Breadcrumb: Control") },
                  { label: "Restricted", disabled: true },
                  { label: "Edges", onClick: () => onAction("Breadcrumb: Edges") },
                  { label: "edge-alpha" },
                ]}
              />
            </DemoSection>

            <DemoSection id="breadcrumb-with-icons" title="Icons, iconColor & Custom Separator">
              <Breadcrumb
                separator="/"
                items={[
                  { label: "Network", icon: "language", iconColor: "var(--ui-brand)", onClick: () => onAction("Breadcrumb: Network") },
                  { label: "PoPs", icon: "dns", onClick: () => onAction("Breadcrumb: PoPs") },
                  { label: "ap-south-1" },
                ]}
              />
            </DemoSection>

            <DemoSection id="breadcrumb-max-items" title="MaxItems Middle Ellipsis (Click … to Expand)">
              <Breadcrumb
                maxItems={3}
                items={[
                  { label: "Home", icon: "home", onClick: () => onAction("Home") },
                  { label: "Organization", onClick: () => onAction("Org") },
                  { label: "Cluster", onClick: () => onAction("Cluster") },
                  { label: "Region", onClick: () => onAction("Region") },
                  { label: "Node-04" },
                ]}
              />
            </DemoSection>

            <DemoSection id="breadcrumb-template" title="Custom itemRender Template">
              <Breadcrumb
                itemRender={(item, { isLast }) => (
                  <Stack orientation="horizontal" gap={4} align="center">
                    <span>{item.label}</span>
                    {isLast ? <Badge severity="info">Current</Badge> : null}
                  </Stack>
                )}
                items={[
                  { label: "Docs", onClick: () => onAction("Docs") },
                  { label: "Components", onClick: () => onAction("Components") },
                  { label: "Breadcrumb" },
                ]}
              />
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
          items={[
            { id: "breadcrumb-default", label: "Default & Disabled Item" },
            { id: "breadcrumb-with-icons", label: "Icons & Separator" },
            { id: "breadcrumb-max-items", label: "MaxItems Ellipsis" },
            { id: "breadcrumb-template", label: "Custom Template" },
          ]}
        />
      </aside>
    </div>
  );
}
