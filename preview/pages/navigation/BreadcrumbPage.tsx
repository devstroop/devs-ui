import {
  Breadcrumb,
  Stack,
  Text,
  Toc,
  Icon,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function BreadcrumbPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Breadcrumb", icon: "chevron_right" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Breadcrumb
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="breadcrumb-default" title="Breadcrumb (Default)">
              <Breadcrumb
                items={[
                  { label: "Control", onClick: () => onAction("Breadcrumb: Control") },
                  { label: "Edges", onClick: () => onAction("Breadcrumb: Edges") },
                  { label: "edge-alpha" },
                ]}
              />
            </DemoSection>

            <DemoSection id="breadcrumb-with-icons" title="Breadcrumb (With Icons)">
              <Breadcrumb
                items={[
                  { label: "Network", icon: <Icon name="language" size={13} />, onClick: () => onAction("Breadcrumb: Network") },
                  { label: "PoPs", icon: <Icon name="dns" size={13} />, onClick: () => onAction("Breadcrumb: PoPs") },
                  { label: "ap-south-1" },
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
          items={
            [
            { id: "breadcrumb-default", label: "Breadcrumb (Default)" },
            { id: "breadcrumb-with-icons", label: "Breadcrumb (With Icons)" },
            ]
          }
        />
      </aside>
    </div>
  );
}
