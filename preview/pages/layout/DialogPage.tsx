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
  SelectBar,
  Stack,
  Switch,
  Text,
  Toc,
  useDialog,
  type DrawerSide,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const BOUNDS_STORAGE_KEY = "dx-ui.dialog-demo.bounds";

interface SavedDialogBounds {
  width: number;
  height: number;
  left: number;
  top: number;
}

const DEFAULT_BOUNDS: SavedDialogBounds = {
  width: 500,
  height: 260,
  left: 160,
  top: 140,
};

function clampBounds(raw: Partial<SavedDialogBounds>): SavedDialogBounds {
  const vw = typeof window !== "undefined" && window.innerWidth > 0 ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" && window.innerHeight > 0 ? window.innerHeight : 800;
  const maxW = Math.max(280, vw - 32);
  const maxH = Math.max(180, vh - 32);
  const width =
    typeof raw.width === "number" && Number.isFinite(raw.width)
      ? Math.round(Math.min(maxW, Math.max(280, raw.width)))
      : DEFAULT_BOUNDS.width;
  const height =
    typeof raw.height === "number" && Number.isFinite(raw.height)
      ? Math.round(Math.min(maxH, Math.max(180, raw.height)))
      : DEFAULT_BOUNDS.height;
  const maxLeft = Math.max(0, vw - width);
  const maxTop = Math.max(0, vh - height);
  const left =
    typeof raw.left === "number" && Number.isFinite(raw.left)
      ? Math.round(Math.min(maxLeft, Math.max(0, raw.left)))
      : Math.min(maxLeft, DEFAULT_BOUNDS.left);
  const top =
    typeof raw.top === "number" && Number.isFinite(raw.top)
      ? Math.round(Math.min(maxTop, Math.max(0, raw.top)))
      : Math.min(maxTop, DEFAULT_BOUNDS.top);
  return { width, height, left, top };
}

function loadSavedBounds(): SavedDialogBounds {
  if (typeof window === "undefined") return { ...DEFAULT_BOUNDS };
  try {
    const raw = window.localStorage.getItem(BOUNDS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BOUNDS };
    return clampBounds(JSON.parse(raw) as Partial<SavedDialogBounds>);
  } catch {
    return { ...DEFAULT_BOUNDS };
  }
}

function saveBounds(bounds: SavedDialogBounds) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOUNDS_STORAGE_KEY, JSON.stringify(bounds));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

const SIDE_OPTIONS: { value: DrawerSide; label: string }[] = [
  { value: "right", label: "Right" },
  { value: "left", label: "Left" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
];

const NEXT_SIDE: Record<DrawerSide, DrawerSide> = {
  right: "left",
  left: "top",
  top: "bottom",
  bottom: "right",
};

function PersistedBoundsDemo({ onAction }: { onAction: (msg: string) => void }) {
  const [open, setOpen] = useState(false);
  const [bounds, setBounds] = useState<SavedDialogBounds>(() => loadSavedBounds());
  const [origin, setOrigin] = useState<SavedDialogBounds>(() => loadSavedBounds());

  const handleOpen = () => {
    const current = loadSavedBounds();
    setBounds(current);
    setOrigin(current);
    setOpen(true);
  };

  const handleClose = (msg?: string) => {
    saveBounds(clampBounds(bounds));
    setOpen(false);
    if (msg) onAction(msg);
  };

  const handleReset = () => {
    setBounds({ ...DEFAULT_BOUNDS });
    setOrigin({ ...DEFAULT_BOUNDS });
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(BOUNDS_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    onAction("Saved dialog bounds reset");
  };

  return (
    <Stack gap={10}>
      <Stack orientation="horizontal" gap={8} wrap>
        <Button variant="filled" severity="primary" onClick={handleOpen}>
          Open Persisted Dialog
        </Button>
        <Button variant="outlined" onClick={handleReset}>
          Reset Saved Bounds
        </Button>
      </Stack>
      <Text variant="caption" muted>
        Saved bounds: {bounds.width}×{bounds.height}px at ({bounds.left}, {bounds.top})
      </Text>
      <Dialog
        open={open}
        onClose={() => handleClose()}
        title="Persisted Position & Size"
        subtitle="Drag or resize, then close and reopen to restore from localStorage."
        icon="save"
        draggable
        resizable
        width={origin.width}
        height={origin.height}
        left={origin.left}
        top={origin.top}
        onDrag={(pos) => {
          setBounds((prev) =>
            clampBounds({
              ...prev,
              left: origin.left + pos.x,
              top: origin.top + pos.y,
            }),
          );
        }}
        onResize={(size) => {
          setBounds((prev) =>
            clampBounds({
              ...prev,
              width: size.width,
              height: size.height,
            }),
          );
        }}
        footer={
          <Button
            size="sm"
            variant="filled"
            severity="primary"
            onClick={() =>
              handleClose(`Closed at ${bounds.width}×${bounds.height} (${bounds.left}, ${bounds.top})`)
            }
          >
            Done
          </Button>
        }
      >
        <Stack gap={8}>
          <Text variant="body2" muted>
            Position and size are persisted to <code>localStorage</code> under{" "}
            <code>{BOUNDS_STORAGE_KEY}</code>.
          </Text>
          <Text variant="caption" muted>
            Current: {bounds.width}×{bounds.height}px · left {bounds.left}px · top {bounds.top}px
          </Text>
        </Stack>
      </Dialog>
    </Stack>
  );
}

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
            iconStyle: { color: "var(--dx-ok-dot)" },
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
            iconStyle: { color: "var(--dx-err-dot)" },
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
    </Stack>
  );
}

function OverlayClickDemo({ onAction }: { onAction: (msg: string) => void }) {
  const dialog = useDialog();

  return (
    <Stack orientation="horizontal" gap={8} wrap>
      <Button
        variant="outlined"
        onClick={async () => {
          await dialog.open({
            title: "Close on Overlay Click",
            closeOnOverlayClick: true,
            content: (
              <Text variant="body2" muted>
                Click anywhere on the dimmed backdrop outside this dialog to close it immediately.
              </Text>
            ),
          });
          onAction("Overlay-click dialog closed");
        }}
      >
        closeOnOverlayClick = true
      </Button>
      <Button
        variant="outlined"
        onClick={async () => {
          await dialog.open({
            title: "Backdrop Click Ignored",
            closeOnOverlayClick: false,
            content: ({ close }) => (
              <Stack gap={12}>
                <Text variant="body2" muted>
                  Clicking the dimmed backdrop does nothing. Use the close button, Escape, or the button below.
                </Text>
                <Button size="sm" variant="filled" severity="primary" onClick={() => close()}>
                  Close Dialog
                </Button>
              </Stack>
            ),
          });
          onAction("Protected dialog closed");
        }}
      >
        closeOnOverlayClick = false
      </Button>
    </Stack>
  );
}

function SideDialogDemo({ onAction }: { onAction: (msg: string) => void }) {
  const dialog = useDialog();
  const [side, setSide] = useState<DrawerSide>("right");
  const [showMask, setShowMask] = useState(true);
  const [closeOnOverlayClick, setCloseOnOverlayClick] = useState(true);
  const [resizable, setResizable] = useState(true);
  const [requireConfirmClose, setRequireConfirmClose] = useState(false);

  const openConfiguredSideDialog = async () => {
    let activeSide: DrawerSide = side;
    let expanded = false;

    const saved = await dialog.openSide<boolean>({
      title: `Side Dialog (${activeSide})`,
      side: activeSide,
      showMask,
      closeOnOverlayClick: showMask ? closeOnOverlayClick : false,
      resizable,
      minWidth: 350,
      minHeight: 250,
      resizeBarTitle: "Drag to resize side dialog",
      canClose: requireConfirmClose
        ? () =>
            dialog.confirm({
              title: "Discard side dialog changes?",
              description: "You enabled the canClose guard. Confirm to close this side dialog.",
              confirmLabel: "Close anyway",
              severity: "warning",
            })
        : undefined,
      content: ({ close, update }) => (
        <Stack gap={12}>
          <Text variant="body2" muted>
            Configured with <code>side=&quot;{activeSide}&quot;</code>,{" "}
            <code>showMask={String(showMask)}</code>,{" "}
            <code>closeOnOverlayClick={String(showMask && closeOnOverlayClick)}</code>, and{" "}
            <code>resizable={String(resizable)}</code>.
          </Text>
          <Stack orientation="horizontal" gap={8} wrap>
            <Button
              size="sm"
              variant="outlined"
              onClick={() => {
                activeSide = NEXT_SIDE[activeSide];
                update({
                  side: activeSide,
                  title: `Side Dialog (${activeSide})`,
                });
              }}
            >
              Cycle Side (updateSide)
            </Button>
            <Button
              size="sm"
              variant="outlined"
              onClick={() => {
                expanded = !expanded;
                update({
                  width: expanded ? 520 : 380,
                  height: expanded ? 420 : 320,
                  title: expanded ? `Side Dialog (${activeSide}, expanded)` : `Side Dialog (${activeSide})`,
                });
              }}
            >
              Toggle Size
            </Button>
            <Button size="sm" variant="filled" severity="primary" onClick={() => close(true)}>
              Apply Changes
            </Button>
          </Stack>
        </Stack>
      ),
    });
    onAction(saved ? "Side dialog applied" : "Side dialog closed");
  };

  return (
    <Stack gap={12}>
      <Stack orientation="horizontal" gap={12} wrap align="center">
        <SelectBar
          size="sm"
          options={SIDE_OPTIONS}
          value={side}
          onChange={setSide}
        />
      </Stack>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "10px 20px",
          maxWidth: 480,
        }}
      >
        <Switch checked={showMask} onChange={setShowMask} label="Show mask" />
        <Switch
          checked={showMask && closeOnOverlayClick}
          disabled={!showMask}
          onChange={setCloseOnOverlayClick}
          label="Close on overlay click"
        />
        <Switch checked={resizable} onChange={setResizable} label="Resizable" />
        <Switch
          checked={requireConfirmClose}
          onChange={setRequireConfirmClose}
          label="Confirm before closing"
        />
      </div>
      <Stack orientation="horizontal" gap={8} wrap>
        <Button variant="filled" severity="primary" onClick={() => void openConfiguredSideDialog()}>
          Open Side Dialog
        </Button>
      </Stack>
    </Stack>
  );
}

function CustomClassesDemo({ onAction }: { onAction: (msg: string) => void }) {
  const dialog = useDialog();

  return (
    <>
      <style>{`
        .demo-dialog-wrapper {
          backdrop-filter: blur(4px);
        }
        .demo-dialog-surface {
          border: 2px solid var(--dx-brand);
          box-shadow: 0 20px 50px color-mix(in srgb, var(--dx-brand) 22%, transparent);
        }
        .demo-dialog-content {
          background: var(--dx-surface-band);
          border-top: 1px dashed var(--dx-border-hairline);
          border-bottom: 1px dashed var(--dx-border-hairline);
        }
      `}</style>
      <Button
        variant="outlined"
        onClick={async () => {
          await dialog.open({
            title: "Custom Styled Dialog",
            icon: "palette",
            iconStyle: { color: "var(--dx-brand)" },
            wrapperClassName: "demo-dialog-wrapper",
            className: "demo-dialog-surface",
            contentClassName: "demo-dialog-content",
            content: (
              <Text variant="body2" muted>
                Styled via <code>wrapperClassName</code> (blurred backdrop),{" "}
                <code>className</code> (accent border & shadow), and{" "}
                <code>contentClassName</code> (dashed body surface).
              </Text>
            ),
            footer: ({ close }) => (
              <Button size="sm" variant="filled" severity="primary" onClick={() => close()}>
                Close
              </Button>
            ),
          });
          onAction("Custom class dialog closed");
        }}
      >
        Open Custom CSS Dialog
      </Button>
    </>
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
      <div className="dx-preview-grid">
        <div className="dx-preview-content">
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

              <DemoSection
                id="persisted"
                title="Persisted Position & Size (localStorage)"
                description="Save and restore drag position and resize dimensions across opens via onDrag and onResize."
              >
                <PersistedBoundsDemo onAction={onAction} />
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

              <DemoSection id="imperative" title="DialogProvider (open / alert / confirm)">
                <ImperativeDialogDemo onAction={onAction} />
              </DemoSection>

              <DemoSection
                id="overlay"
                title="Close on Overlay Click"
                description="Compare backdrop dismissal enabled versus disabled."
              >
                <OverlayClickDemo onAction={onAction} />
              </DemoSection>

              <DemoSection
                id="side-dialog"
                title="Side Dialog"
                description="Configure position, mask, overlay dismissal, resize handle, and close guard — or mutate side/size at runtime with updateSide()."
              >
                <SideDialogDemo onAction={onAction} />
              </DemoSection>

              <DemoSection
                id="custom-css"
                title="Custom CSS Classes"
                description="Customize the backdrop wrapper, dialog container, and body content using wrapperClassName, className, and contentClassName."
              >
                <CustomClassesDemo onAction={onAction} />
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
        <aside className="dx-preview-toc" aria-label="On this page">
          <Text variant="overline" muted as="p" className="dx-preview-toc__title">
            On this page
          </Text>
          <Toc
            scrollContainer=".dx-body"
            items={[
              { id: "dialog", label: "Dialog" },
              { id: "persisted", label: "Persisted Position & Size" },
              { id: "confirmdialog", label: "ConfirmDialog & AlertDialog" },
              { id: "imperative", label: "DialogProvider" },
              { id: "overlay", label: "Close on Overlay Click" },
              { id: "side-dialog", label: "Side Dialog" },
              { id: "custom-css", label: "Custom CSS Classes" },
              { id: "advanced", label: "Busy, Dynamic & Non-Modal" },
            ]}
          />
        </aside>
      </div>
    </DialogProvider>
  );
}
