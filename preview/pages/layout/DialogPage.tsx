import { useState } from "react";
import {
  AlertDialog,
  Breadcrumb,
  Button,
  CheckBox,
  ConfirmDialog,
  Dialog,
  DialogProvider,
  ProgressBar,
  Stack,
  Text,
  Toc,
  useDialog,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

function ImperativeDialogDemo({ onAction }: { onAction: (msg: string) => void }) {
  const dialog = useDialog();

  return (
    <Stack orientation="horizontal" gap={8} wrap>
      <Button
        variant="filled"
        severity="primary"
        onClick={async () => {
          await dialog.alert({
            title: "Deployment Complete",
            icon: "check_circle",
            iconStyle: { color: "var(--ui-ok-dot)" },
            description: "All edge nodes are now serving release v2.4.0.",
            okLabel: "Got it",
          });
          onAction("Alert acknowledged");
        }}
      >
        Alert Dialog
      </Button>
      <Button
        variant="outlined"
        severity="danger"
        onClick={async () => {
          const ok = await dialog.confirm({
            title: "Rotate API key?",
            icon: "warning",
            iconStyle: { color: "var(--ui-err-dot)" },
            description: "Existing clients using the current key will need to reconnect.",
            confirmLabel: "Rotate",
          });
          onAction(ok ? "Key rotated" : "Key rotation cancelled");
        }}
      >
        Imperative Confirm
      </Button>
      <Button
        variant="outlined"
        onClick={async () => {
          const result = await dialog.open<string>({
            title: "Inspect Cluster",
            subtitle: "Draggable & resizable imperative dialog",
            icon: "dns",
            draggable: true,
            resizable: true,
            width: 520,
            content: ({ close }) => (
              <Stack gap={12}>
                <Text variant="body2" muted>
                  Drag the title bar to reposition or pull the bottom-right corner to resize.
                </Text>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" variant="filled" severity="primary" onClick={() => close("us-east-1")}>
                    Select us-east-1
                  </Button>
                  <Button size="sm" onClick={() => close("eu-west-1")}>
                    Select eu-west-1
                  </Button>
                </Stack>
              </Stack>
            ),
          });
          onAction(result ? `Selected ${result}` : "Dialog dismissed");
        }}
      >
        Draggable / Resizable
      </Button>
      <Button
        variant="outlined"
        onClick={async () => {
          const saved = await dialog.openSide<boolean>({
            title: "Side Dialog",
            side: "right",
            resizable: true,
            showMask: false,
            content: ({ close }) => (
              <Stack gap={12}>
                <Text variant="body2" muted>
                  Opened via <code>useDialog().openSide()</code> with non-modal interaction and a resizable edge.
                </Text>
                <Button size="sm" variant="filled" severity="primary" onClick={() => close(true)}>
                  Apply Changes
                </Button>
              </Stack>
            ),
          });
          onAction(saved ? "Side dialog applied" : "Side dialog closed");
        }}
      >
        Open Side Dialog
      </Button>
    </Stack>
  );
}

function AdvancedDialogDemo({ onAction }: { onAction: (msg: string) => void }) {
  const dialog = useDialog();

  const openBusyDialog = () => {
    const id = "demo-busy-dialog";
    void dialog.open({
      id,
      showTitle: false,
      showClose: false,
      dismissible: false,
      width: 340,
      ariaLabel: "Syncing cluster state",
      content: (
        <Stack gap={10}>
          <Text variant="subtitle2">Syncing cluster state…</Text>
          <ProgressBar mode="indeterminate" aria-label="Syncing" />
          <Text variant="caption" muted>
            Overlay click and Escape are disabled until completion.
          </Text>
        </Stack>
      ),
    });
    window.setTimeout(() => {
      dialog.close(id);
      onAction("Busy dialog finished");
    }, 1800);
  };

  const openDynamicAndStacked = () => {
    let expanded = false;
    void dialog.open({
      title: "Dynamic Dialog (460px)",
      width: 460,
      content: ({ update, close }) => (
        <Stack gap={12}>
          <Text variant="body2" muted>
            Call <code>update(patch)</code> inside dialog content to change title, width, or options
            at runtime, or stack another dialog on top.
          </Text>
          <Stack orientation="horizontal" gap={8} wrap>
            <Button
              size="sm"
              variant="outlined"
              onClick={() => {
                expanded = !expanded;
                update({
                  title: expanded ? "Expanded Dialog (660px)" : "Dynamic Dialog (460px)",
                  width: expanded ? 660 : 460,
                });
              }}
            >
              Toggle Width & Title
            </Button>
            <Button
              size="sm"
              variant="outlined"
              onClick={async () => {
                const ok = await dialog.confirm({
                  title: "Nested Confirm",
                  description: "Escape closes only this top dialog, restoring focus below.",
                  confirmLabel: "Confirm",
                });
                onAction(ok ? "Nested confirmed" : "Nested cancelled");
              }}
            >
              Open Stacked Confirm
            </Button>
            <Button size="sm" variant="filled" severity="primary" onClick={() => close()}>
              Done
            </Button>
          </Stack>
        </Stack>
      ),
    });
  };

  const openPositionedNonModal = () => {
    void dialog.open({
      title: "Floating Inspector",
      icon: "push_pin",
      showMask: false,
      draggable: true,
      width: 360,
      top: 88,
      left: "calc(100vw - 400px)",
      content: ({ close }) => (
        <Stack gap={10}>
          <Text variant="body2" muted>
            Non-modal (<code>showMask=false</code>) positioned via <code>top</code> / <code>left</code>.
            The page behind stays interactive.
          </Text>
          <Button size="sm" onClick={() => close()}>
            Dismiss
          </Button>
        </Stack>
      ),
    });
  };

  return (
    <Stack orientation="horizontal" gap={8} wrap>
      <Button variant="outlined" onClick={openBusyDialog}>
        Busy Dialog (1.8s)
      </Button>
      <Button variant="outlined" onClick={openDynamicAndStacked}>
        Dynamic Update & Stacked
      </Button>
      <Button variant="outlined" onClick={openPositionedNonModal}>
        Positioned Non-Modal
      </Button>
    </Stack>
  );
}

export function DialogPage({ onAction }: { onAction: (msg: string) => void }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [guardOpen, setGuardOpen] = useState(false);
  const [allowGuardClose, setAllowGuardClose] = useState(false);

  return (
    <DialogProvider>
      <div className="ui-preview-grid">
        <div className="ui-preview-content">
          <Stack gap={16}>
            <Stack gap={4}>
              <Breadcrumb
                items={[
                  { label: "Layout", icon: "grid_view" },
                  { label: "Dialog", icon: "open_in_new" },
                ]}
              />
              <Text as="h1" variant="h2">
                Dialog
              </Text>
            </Stack>
            <Stack gap={24}>
              <DemoSection id="dialog" title="Dialog">
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button variant="filled" severity="primary" onClick={() => setDialogOpen(true)}>
                    Open Dialog
                  </Button>
                  <Button variant="outlined" onClick={() => setGuardOpen(true)}>
                    Close Guard (canClose)
                  </Button>
                </Stack>
              </DemoSection>

              <DemoSection id="confirmdialog" title="ConfirmDialog & AlertDialog">
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button variant="filled" severity="danger" onClick={() => setConfirmOpen(true)}>
                    Confirm Drain Node
                  </Button>
                  <Button variant="outlined" onClick={() => setAlertOpen(true)}>
                    Show AlertDialog
                  </Button>
                </Stack>
              </DemoSection>

              <DemoSection id="imperative" title="DialogProvider (open / alert / confirm / openSide)">
                <ImperativeDialogDemo onAction={onAction} />
              </DemoSection>

              <DemoSection
                id="advanced"
                title="Busy, Dynamic Update, Stacked & Non-Modal"
                description="Lock dismissal during async work, update dialog props at runtime, stack dialogs, or float non-modal windows."
              >
                <AdvancedDialogDemo onAction={onAction} />
              </DemoSection>

              <Dialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                title="Sample Dialog"
                subtitle="Portal-mounted modal with Escape & backdrop dismissal."
                icon="info"
                draggable
                resizable
                footer={
                  <>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button
                      variant="filled"
                      severity="primary"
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
                  Dialog body content. Try dragging the header or resizing the bottom-right corner.
                </Text>
              </Dialog>

              <Dialog
                open={guardOpen}
                onClose={() => {
                  setGuardOpen(false);
                  setAllowGuardClose(false);
                }}
                title="Unsaved Changes"
                closeOnOverlayClick={false}
                canClose={() => allowGuardClose}
                footer={
                  <Button
                    variant="filled"
                    severity="primary"
                    disabled={!allowGuardClose}
                    onClick={() => {
                      setGuardOpen(false);
                      setAllowGuardClose(false);
                      onAction("Guarded dialog closed");
                    }}
                  >
                    Done
                  </Button>
                }
              >
                <Stack gap={12}>
                  <Text variant="body2" muted>
                    Overlay click is disabled and <code>canClose</code> blocks closing until you check the box below.
                  </Text>
                  <CheckBox
                    checked={allowGuardClose}
                    onChange={setAllowGuardClose}
                    label="Allow closing this dialog"
                  />
                </Stack>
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

              <AlertDialog
                open={alertOpen}
                title="Maintenance Window"
                icon="schedule"
                description="Scheduled control-plane maintenance begins Sunday at 02:00 UTC."
                onClose={() => {
                  setAlertOpen(false);
                  onAction("AlertDialog closed");
                }}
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
            items={[
              { id: "dialog", label: "Dialog" },
              { id: "confirmdialog", label: "ConfirmDialog & AlertDialog" },
              { id: "imperative", label: "DialogProvider" },
              { id: "advanced", label: "Busy, Dynamic & Non-Modal" },
            ]}
          />
        </aside>
      </div>
    </DialogProvider>
  );
}
