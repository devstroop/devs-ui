import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Notification,
  SelectBar,
  Stack,
  Text,
  ToastProvider,
  Toc,
  useToast,
  type NotificationItem,
  type NotificationPosition,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const POSITIONS: Array<{ value: NotificationPosition; label: string }> = [
  { value: "top-right", label: "Top Right" },
  { value: "top-center", label: "Top Center" },
  { value: "top-left", label: "Top Left" },
  { value: "bottom-right", label: "Bottom Right" },
  { value: "bottom-center", label: "Bottom Center" },
  { value: "bottom-left", label: "Bottom Left" },
];

function ImperativeToastDemo({ onAction }: { onAction: (msg: string) => void }) {
  const toast = useToast();

  return (
    <Stack orientation="horizontal" gap={8} wrap>
      <Button
        onClick={() => {
          toast.info("Background sync started.", "Sync", 3500, { showProgress: true });
          onAction("useToast().info");
        }}
      >
        toast.info()
      </Button>
      <Button
        variant="filled"
        severity="success"
        onClick={() => {
          toast.success("All edge nodes healthy.", "Health Check", {
            showProgress: true,
            closeOnClick: true,
          });
          onAction("useToast().success");
        }}
      >
        toast.success()
      </Button>
      <Button
        onClick={() => {
          toast.warning("Certificate expires in 7 days.", {
            summary: "TLS Renewal",
            showProgress: true,
          });
          onAction("useToast().warning");
        }}
      >
        toast.warning()
      </Button>
      <Button
        variant="filled"
        severity="danger"
        onClick={() => {
          toast.error("Failed to reach upstream origin.", "Upstream Error", 5000, {
            showProgress: true,
          });
          onAction("useToast().error");
        }}
      >
        toast.error()
      </Button>
      <Button variant="outlined" onClick={() => toast.clear()}>
        Clear All
      </Button>
    </Stack>
  );
}

export function ToastsPage({ onAction }: { onAction: (msg: string) => void }) {
  const [toasts, setToasts] = useState<NotificationItem[]>([]);
  const [position, setPosition] = useState<NotificationPosition>("top-right");

  const pushToast = (
    severity: NonNullable<NotificationItem["severity"]>,
    overrides: Partial<NotificationItem> = {},
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [
      ...prev,
      {
        id,
        severity,
        summary: `${severity.toUpperCase()} event`,
        detail: "Snapshot reconciled across edge PoPs.",
        duration: 4000,
        showProgress: true,
        ...overrides,
      },
    ]);
    onAction(`Toast (${severity})`);
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "Toasts", icon: "campaign" },
              ]}
            />
            <Text as="h1" variant="h2">
              Toasts
            </Text>
          </Stack>
          <Stack gap={24}>
            <DemoSection id="severities-countdown" title="Timed Toasts with Countdown Progress">
              <Stack orientation="horizontal" gap={8} wrap>
                <Button onClick={() => pushToast("info")}>Info Toast</Button>
                <Button variant="filled" severity="primary" onClick={() => pushToast("success")}>
                  Success Toast
                </Button>
                <Button onClick={() => pushToast("warning")}>Warning Toast</Button>
                <Button variant="filled" severity="danger" onClick={() => pushToast("danger")}>
                  Error Toast
                </Button>
              </Stack>
            </DemoSection>

            <DemoSection id="toast-position" title="Notification Position">
              <Stack gap={12}>
                <SelectBar
                  value={position}
                  onChange={(v) => setPosition(v as NotificationPosition)}
                  options={POSITIONS}
                />
                <div>
                  <Button
                    variant="filled"
                    severity="primary"
                    onClick={() =>
                      pushToast("info", {
                        summary: `Position: ${position}`,
                        detail: "Change the selector above to anchor toasts to any screen edge.",
                      })
                    }
                  >
                    Show Toast at {position}
                  </Button>
                </div>
              </Stack>
            </DemoSection>

            <DemoSection id="interactive-rich-overrides" title="Interactive, Rich Content & Variant Overrides">
              <Stack orientation="horizontal" gap={8} wrap>
                <Button
                  onClick={() =>
                    pushToast("info", {
                      summary: (
                        <Stack orientation="horizontal" gap={6} align="center">
                          <span>Deploy #42</span>
                          <Badge severity="info" size="xs" pill>
                            LIVE
                          </Badge>
                        </Stack>
                      ),
                      detail: "Click this toast (or press Enter) to inspect and dismiss.",
                      payload: { deployId: 42 },
                      closeOnClick: true,
                      onClick: (item) =>
                        onAction(`Clicked toast payload: ${JSON.stringify(item.payload)}`),
                      onClose: () => onAction("Interactive toast closed"),
                    })
                  }
                >
                  Interactive + Rich Toast
                </Button>
                <Button
                  onClick={() =>
                    pushToast("warning", {
                      summary: "Persistent notice",
                      detail: "Duration is 0 — countdown progress bar is omitted.",
                      duration: 0,
                      variant: "outlined",
                      shade: "dark",
                    })
                  }
                >
                  Persistent Outlined Toast
                </Button>
              </Stack>
            </DemoSection>

            <DemoSection id="toast-provider-hook" title="Imperative ToastProvider & useToast()">
              <ToastProvider position="bottom-right" duration={4000}>
                <ImperativeToastDemo onAction={onAction} />
              </ToastProvider>
            </DemoSection>
          </Stack>
        </Stack>

        <Notification
          items={toasts}
          position={position}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "severities-countdown", label: "Timed Toasts with Countdown" },
            { id: "toast-position", label: "Notification Position" },
            { id: "interactive-rich-overrides", label: "Interactive, Rich & Overrides" },
            { id: "toast-provider-hook", label: "ToastProvider & useToast()" },
          ]}
        />
      </aside>
    </div>
  );
}
