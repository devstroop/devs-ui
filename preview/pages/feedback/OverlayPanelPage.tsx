import { Breadcrumb, Button, OverlayPanel, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function OverlayPanelPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Feedback", icon: "notifications" },
            { label: "OverlayPanel", icon: "wysiwyg" },
          ]}
        />
        <Text as="h1" variant="h2">
          OverlayPanel
        </Text>
      </Stack>

      <DemoSection title="Anchored Popover Panels">
        <Stack orientation="horizontal" gap={12} wrap>
          <OverlayPanel
            trigger={<Button variant="filled" severity="primary">Open Bottom-Start</Button>}
            header="Quick Inspector"
            showCloseButton
            footer={
              <Button size="sm" variant="filled" severity="primary" onClick={() => onAction("Applied inspector changes")}>
                Apply
              </Button>
            }
          >
            <Text variant="body2" muted>
              OverlayPanel renders in a viewport-clamped portal and closes on outside click or
              Escape.
            </Text>
          </OverlayPanel>

          <OverlayPanel
            trigger={<Button>Open Bottom-End</Button>}
            placement="bottom-end"
            header="Node Details"
            showCloseButton
          >
            <Text variant="body2" muted>
              Aligned to the trailing edge of the trigger element.
            </Text>
          </OverlayPanel>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
