import { Alert, Breadcrumb, Stack, Text } from "../../../src";

export function AlertsPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "Alerts", icon: "warning" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Alerts
        </Text>
      </Stack>
          <Stack gap={8}>
        <Alert severity="info" title="Info">
          Snapshot v42 propagated to 3 edge nodes.
        </Alert>
        <Alert severity="success" title="Success">
          ACME certificate renewed automatically.
        </Alert>
        <Alert severity="warning" title="Warning" allowClose onClose={() => onAction("Closed warning")}>
          Origin latency exceeded 120ms threshold.
        </Alert>
        <Alert severity="error" title="Error">
          Tunnel heartbeat missed on pop-3.
        </Alert>
      </Stack>
    </Stack>
  );
}
