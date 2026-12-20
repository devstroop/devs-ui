import { Breadcrumb, ContextMenu, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ContextMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "ContextMenu", icon: "more_vert" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ContextMenu
        </Text>
      </Stack>
      <DemoSection>
        <ContextMenu
          items={[
            { key: "inspect", label: "Inspect", shortcut: "⌘I", onClick: () => onAction("Context: Inspect") },
            { key: "sync", label: "Force sync", onClick: () => onAction("Context: Sync") },
            { key: "div", divider: true },
            { key: "delete", label: "Remove", danger: true, onClick: () => onAction("Context: Remove") },
          ]}
        >
          <div
            style={{
              padding: 32,
              border: "1px dashed var(--ui-border-strong)",
              borderRadius: "var(--ui-radius-md)",
              textAlign: "center",
            }}
          >
            <Text variant="body2" muted>
              Right-click anywhere inside this area to open ContextMenu
            </Text>
          </div>
        </ContextMenu>
      </DemoSection>
    </Stack>
  );
}
