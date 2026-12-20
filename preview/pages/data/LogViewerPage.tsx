import { Breadcrumb, LogViewer, Stack, Text } from "../../../src";

export function LogViewerPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "LogViewer", icon: "terminal" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          LogViewer
        </Text>
      </Stack>
          <LogViewer
        lines={[
          "2026-12-19T04:00:01Z INFO  devstroop_edge: listening on :443",
          "2026-12-19T04:00:02Z INFO  devstroop_origin: connected to 2 edge PoPs",
          "2026-12-19T04:00:05Z WARN  devstroop_edge: latency spike on pop-2 (142ms)",
        ]}
      />
    </Stack>
  );
}
