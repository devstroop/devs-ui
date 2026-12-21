import { Breadcrumb, Button, EmptyState, Stack, Text } from "../../../src";

export function EmptyStatePage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "EmptyState", icon: "inbox" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          EmptyState
        </Text>
      </Stack>
          <EmptyState
        title="No routes configured"
        description="Create a hostname mapping to route traffic to an origin tunnel."
        action={
          <Button variant="filled" severity="primary" size="sm" onClick={() => onAction("EmptyState CTA")}>
            Add route
          </Button>
        }
      />
    </Stack>
  );
}
