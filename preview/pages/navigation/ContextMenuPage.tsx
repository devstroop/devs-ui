import {
  Breadcrumb,
  Button,
  ContextMenu,
  ContextMenuProvider,
  Stack,
  Text,
  useContextMenu,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

function ImperativeDemos({ onAction }: { onAction: (msg: string) => void }) {
  const ctx = useContextMenu();
  const files = Array.from({ length: 12 }, (_, i) => `Document ${i + 1}.docx`);

  return (
    <Stack gap={16}>
      <Stack orientation="horizontal" gap={8} wrap>
        <Button
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            ctx.open(
              { x: rect.left, y: rect.bottom + 6 },
              [
                { key: "open", label: "Open Details", icon: "open_in_new" },
                {
                  key: "export",
                  label: "Export As",
                  icon: "download",
                  items: [
                    { key: "csv", label: "CSV" },
                    { key: "json", label: "JSON" },
                  ],
                },
              ],
              { onSelect: (item) => onAction(`Imperative: ${item.label}`) },
            );
          }}
        >
          Open Imperative Items
        </Button>

        <Button
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            ctx.open(
              { x: rect.left, y: rect.bottom + 6 },
              <Stack gap={8} style={{ padding: 6, minWidth: 200 }}>
                <Text variant="subtitle2">Quick Actions</Text>
                <Text variant="body2" muted>
                  Custom React content inside ContextMenu.
                </Text>
                <Button
                  size="sm"
                  variant="filled"
                  severity="primary"
                  onClick={() => {
                    onAction("Custom popup action");
                    ctx.close();
                  }}
                >
                  Run Action
                </Button>
              </Stack>,
            );
          }}
        >
          Open Custom Content
        </Button>
      </Stack>

      <div
        style={{
          height: 180,
          overflow: "auto",
          border: "1px solid var(--dx-border-hairline)",
          borderRadius: "var(--dx-radius-md)",
        }}
      >
        {files.map((file) => (
          <div
            key={file}
            onContextMenu={(e) =>
              ctx.open(
                e,
                [
                  { key: "open", label: "Open", icon: "open_in_new" },
                  { key: "rename", label: "Rename", icon: "edit" },
                  { key: "delete", label: "Delete", icon: "delete", danger: true },
                ],
                {
                  closeOnScroll: true,
                  onSelect: (item) => onAction(`${item.label}: ${file}`),
                },
              )
            }
            style={{
              padding: "8px 12px",
              borderBottom: "1px solid var(--dx-border-hairline)",
              cursor: "context-menu",
            }}
          >
            <Text variant="body2">{file}</Text>
          </div>
        ))}
      </div>
    </Stack>
  );
}

export function ContextMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <ContextMenuProvider>
      <Stack gap={16}>
        <Stack gap={4}>
          <Breadcrumb
            items={[
              { label: "Navigation", icon: "alt_route" },
              { label: "ContextMenu", icon: "more_vert" },
            ]}
          />
          <Text as="h1" variant="h2">
            ContextMenu
          </Text>
        </Stack>

        <DemoSection title="Declarative Wrapper with Nested Submenus">
          <ContextMenu
            onSelect={(item) => onAction(`Context: ${item.label}`)}
            items={[
              { key: "inspect", label: "Inspect", icon: "search", shortcut: "⌘I" },
              {
                key: "share",
                label: "Share",
                icon: "share",
                items: [
                  { key: "copy-link", label: "Copy Link", icon: "link" },
                  { key: "email", label: "Email", icon: "mail" },
                ],
              },
              { key: "div", divider: true },
              { key: "delete", label: "Remove", icon: "delete", danger: true },
            ]}
          >
            <div
              style={{
                padding: 32,
                border: "1px dashed var(--dx-border-strong)",
                borderRadius: "var(--dx-radius-md)",
                textAlign: "center",
              }}
            >
              <Text variant="body2" muted>
                Right-click anywhere inside this area to open ContextMenu
              </Text>
            </div>
          </ContextMenu>
        </DemoSection>

        <DemoSection title="Imperative Provider, Custom Content & CloseOnScroll List">
          <ImperativeDemos onAction={onAction} />
        </DemoSection>
      </Stack>
    </ContextMenuProvider>
  );
}
