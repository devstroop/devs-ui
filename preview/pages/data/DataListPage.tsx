import { Breadcrumb, Card, DataList, Stack, Text } from "../../../src";

const ROWS = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", latencyMs: 18 },
  { id: "pop-2", name: "edge-beta", region: "eu-west", latencyMs: 142 },
  { id: "pop-3", name: "edge-gamma", region: "us-east", latencyMs: 0 },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", latencyMs: 26 },
];

export function DataListPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "DataList", icon: "view_list" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DataList
        </Text>
      </Stack>
      <DataList
        items={ROWS}
        columns={2}
        getItemKey={(r) => r.id}
        renderItem={(r) => (
          <Card title={r.name}>
            <Text as="span" variant="caption" muted>
              {r.region} · {r.latencyMs}ms
            </Text>
          </Card>
        )}
      />
    </Stack>
  );
}
