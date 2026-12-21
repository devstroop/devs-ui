import {
  Breadcrumb,
  Stack,
  StatusPill,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
} from "../../../src";

const ROWS = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", latencyMs: 18, status: "online" as const },
  { id: "pop-2", name: "edge-beta", region: "eu-west", latencyMs: 142, status: "degraded" as const },
  { id: "pop-3", name: "edge-gamma", region: "us-east", latencyMs: 0, status: "offline" as const },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", latencyMs: 26, status: "online" as const },
];

export function TablePage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "Table", icon: "grid_on" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Table
        </Text>
      </Stack>
          <Table striped>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>ID</TableHeaderCell>
            <TableHeaderCell>PoP</TableHeaderCell>
            <TableHeaderCell>Region</TableHeaderCell>
            <TableHeaderCell>Latency</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r) => (
            <TableRow key={r.id}>
              <TableCell>
                <span className="ui-mono">{r.id}</span>
              </TableCell>
              <TableCell>{r.name}</TableCell>
              <TableCell>{r.region}</TableCell>
              <TableCell>{r.latencyMs}ms</TableCell>
              <TableCell>
                <StatusPill severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"} shade="lighter" pill>
                  {r.status}
                </StatusPill>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Stack>
  );
}
