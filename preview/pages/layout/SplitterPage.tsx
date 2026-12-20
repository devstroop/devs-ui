import { Breadcrumb, Splitter, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SplitterPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Splitter", icon: "vertical_split" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Splitter
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="horizontal-splitter" title="Horizontal Splitter" bare>
              <Splitter
                height={180}
                first={<Text variant="body2">Left Pane — Routes</Text>}
                second={<Text variant="body2">Right Pane — Inspector</Text>}
              />
            </DemoSection>

            <DemoSection id="vertical-splitter" title="Vertical Splitter" bare>
              <Splitter
                orientation="vertical"
                height={200}
                first={<Text variant="body2">Top Pane — Active Tunnels</Text>}
                second={<Text variant="body2">Bottom Pane — Live Logs</Text>}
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
            { id: "horizontal-splitter", label: "Horizontal Splitter" },
            { id: "vertical-splitter", label: "Vertical Splitter" },
            ]
          }
        />
      </aside>
    </div>
  );
}
