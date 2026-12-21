# Overlays and Feedback

`@devstroop/devs-ui` ships a layered set of overlay and feedback primitives (`Dialog`, `ConfirmDialog`, `Drawer`, `Popup`, `Tooltip`, `Overlay`, and `Notification`) aligned to a shared z-index scale in `src/styles/_tokens-default.scss`.

## Choose the right layer

| Component | Z-index token | Use when… |
| :--- | :--- | :--- |
| `Drawer` | `--ui-z-drawer` (`80`) | Editing a record or showing contextual details alongside a page |
| `Dialog` / `ConfirmDialog` | `--ui-z-modal` (`100`) | Blocking user attention for a focused task or destructive confirmation |
| `Popup` | `--ui-z-popover` (`120`) | Anchoring interactive menus, filters, or mini-forms to a trigger element |
| `Notification` | `--ui-z-toast` (`200`) | Surfacing non-blocking status toasts (`info`, `success`, `warning`, `error`) |
| `Tooltip` | `--ui-z-tooltip` (`250`) | Showing short hover/focus hints on controls |
| `Overlay` | Scoped or fullscreen | Blocking a card, table, or entire viewport while work is in progress |

## Show a modal `Dialog` or `ConfirmDialog`

Use `Dialog` for custom forms or rich content, and `ConfirmDialog` for quick yes/no confirmations.

```tsx
import { useState } from "react";
import { Button, ConfirmDialog, Dialog, Stack } from "@devstroop/devs-ui";

export function ModalExamples() {
  const [infoOpen, setInfoOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Stack orientation="horizontal" gap={8}>
      <Button onClick={() => setInfoOpen(true)}>Open dialog</Button>
      <Button variant="filled" severity="danger" onClick={() => setConfirmOpen(true)}>
        Reset workspace
      </Button>

      <Dialog
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="Export settings"
        subtitle="Choose how reports are packaged."
        maxWidth={520}
        footer={
          <Button variant="filled" severity="primary" onClick={() => setInfoOpen(false)}>
            Done
          </Button>
        }
      >
        <p>Exports include current filters and visible columns.</p>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset workspace?"
        description="This clears unsaved local preferences."
        confirmLabel="Reset"
        cancelLabel="Keep"
        variant="danger"
        onConfirm={() => setConfirmOpen(false)}
        onClose={() => setConfirmOpen(false)}
      />
    </Stack>
  );
}
```

## Anchor interactive content with `Popup` and hints with `Tooltip`

`Popup` accepts either static `ReactNode` content or a render function `({ close }) => ReactNode` so actions inside the popover can dismiss it cleanly.

```tsx
import { Button, Popup, Stack, Tooltip } from "@devstroop/devs-ui";

export function PopoverAndTooltip() {
  return (
    <Stack orientation="horizontal" gap={12} align="center">
      <Popup
        placement="bottom"
        align="left"
        trigger={<Button>Quick actions</Button>}
        content={({ close }) => (
          <Stack gap={6}>
            <Button size="sm" onClick={close}>
              Duplicate item
            </Button>
            <Button size="sm" variant="filled" severity="danger" onClick={close}>
              Archive item
            </Button>
          </Stack>
        )}
      />

      <Tooltip text="Keyboard shortcut: Cmd+K" position="top">
        <Button>Command palette</Button>
      </Tooltip>
    </Stack>
  );
}
```

## Display busy state with `Overlay`

Wrap a region (such as a `Card` or table container) in `Overlay` to block interaction while loading. Set `delay` to avoid flashing the spinner on fast requests and `minimumDuration` to prevent jarring flicker.

```tsx
import { Card, Overlay } from "@devstroop/devs-ui";

export function BusyCard({ saving }: { saving: boolean }) {
  return (
    <Overlay
      isBusy={saving}
      text="Saving changes…"
      blur
      delay={150}
      minimumDuration={300}
    >
      <Card>
        <p>Your editable content lives here.</p>
      </Card>
    </Overlay>
  );
}
```

Pass `fullScreen` when an operation must lock the entire viewport.

## Manage toast queues with `Notification`

Keep an array of `NotificationItem` objects in state and pass `items` + `onDismiss` to `Notification`.

```tsx
import { useState } from "react";
import { Button, Notification, type NotificationItem } from "@devstroop/devs-ui";

export function ToastDemo() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  const notify = () => {
    const id = String(Date.now());
    setItems((prev) => [
      ...prev,
      {
        id,
        severity: "success",
        summary: "Saved",
        detail: "Configuration synced to edge nodes.",
      },
    ]);
  };

  return (
    <>
      <Button onClick={notify}>Trigger toast</Button>
      <Notification
        items={items}
        onDismiss={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
      />
    </>
  );
}
```
