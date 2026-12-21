import { useState } from "react";
import {
  Breadcrumb,
  Button,
  ConfirmDialog,
  Dialog,
  Stack,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DialogPage({ onAction }: { onAction: (msg: string) => void }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Dialog", icon: "open_in_new" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Dialog
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="dialog" title="Dialog">
              <Stack orientation="horizontal" gap={8}>
                <Button variant="filled" severity="primary" onClick={() => setDialogOpen(true)}>
                  Open Dialog
                </Button>
              </Stack>
            </DemoSection>

            <DemoSection id="confirmdialog" title="ConfirmDialog">
              <Stack orientation="horizontal" gap={8}>
                <Button variant="filled" severity="danger" onClick={() => setConfirmOpen(true)}>
                  Confirm Drain Node
                </Button>
              </Stack>
            </DemoSection>

            <Dialog
              open={dialogOpen}
              onClose={() => setDialogOpen(false)}
              title="Sample Dialog"
              subtitle="Portal-mounted modal with Escape & backdrop dismissal."
              footer={
                <>
                  <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button
                    variant="filled" severity="primary"
                    onClick={() => {
                      setDialogOpen(false);
                      onAction("Dialog confirmed");
                    }}
                  >
                    Confirm
                  </Button>
                </>
              }
            >
              <Text variant="body2" muted>
                Dialog body content.
              </Text>
            </Dialog>

            <ConfirmDialog
              open={confirmOpen}
              title="Drain edge node?"
              description="Active connections will be gracefully migrated to healthy PoPs."
              confirmLabel="Drain"
              severity="danger"
              onConfirm={() => {
                setConfirmOpen(false);
                onAction("Confirmed drain");
              }}
              onClose={() => setConfirmOpen(false)}
            />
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
            { id: "dialog", label: "Dialog" },
            { id: "confirmdialog", label: "ConfirmDialog" },
            ]
          }
        />
      </aside>
    </div>
  );
}
