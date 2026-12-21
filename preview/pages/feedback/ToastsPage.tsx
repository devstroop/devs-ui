import { useState } from "react";
import { Breadcrumb, Button, Notification, Stack, Text, type NotificationItem } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ToastsPage({ onAction }: { onAction: (msg: string) => void }) {
  const [toasts, setToasts] = useState<NotificationItem[]>([]);

  const pushToast = (severity: NonNullable<NotificationItem["severity"]>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [
      ...prev,
      {
        id,
        severity,
        summary: `${severity.toUpperCase()} event`,
        detail: "Snapshot reconciled across edge PoPs.",
      },
    ]);
    onAction(`Toast (${severity})`);
  };

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "Toasts", icon: "campaign" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Toasts
        </Text>
      </Stack>
      <Stack gap={16}>
        <DemoSection>
          <Stack orientation="horizontal" gap={8} wrap>
            <Button onClick={() => pushToast("info")}>Info Toast</Button>
            <Button variant="filled" severity="primary" onClick={() => pushToast("success")}>Success Toast</Button>
            <Button onClick={() => pushToast("warning")}>Warning Toast</Button>
            <Button variant="filled" severity="danger" onClick={() => pushToast("danger")}>Error Toast</Button>
          </Stack>
        </DemoSection>

        <Notification
          items={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        />
      </Stack>
    </Stack>
  );
}
