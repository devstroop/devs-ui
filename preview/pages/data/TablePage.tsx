import { useState } from "react";
import {
  Breadcrumb,
  SelectBar,
  Stack,
  StatusPill,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  type TableDensity,
  type TableGridLines,
} from "../../../src";

const ROWS = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", latencyMs: 18, status: "online" as const },
  { id: "pop-2", name: "edge-beta", region: "eu-west", latencyMs: 142, status: "degraded" as const },
  { id: "pop-3", name: "edge-gamma", region: "us-east", latencyMs: 0, status: "offline" as const },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", latencyMs: 26, status: "online" as const },
  { id: "pop-5", name: "edge-epsilon", region: "us-west", latencyMs: 34, status: "online" as const },
  { id: "pop-6", name: "edge-zeta", region: "eu-central", latencyMs: 21, status: "online" as const },
  { id: "pop-7", name: "edge-eta", region: "ap-southeast", latencyMs: 31, status: "online" as const },
];

export function TablePage() {
  const [striped, setStriped] = useState(true);
  const [stickyHeader, setStickyHeader] = useState(true);
  const [density, setDensity] = useState<TableDensity>("default");
  const [gridLines, setGridLines] = useState<TableGridLines>("both");

  const avgLatency = Math.round(
    ROWS.filter((r) => r.latencyMs > 0).reduce((s, r) => s + r.latencyMs, 0) /
      ROWS.filter((r) => r.latencyMs > 0).length,
  );

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Table", icon: "grid_on" },
          ]}
        />
        <Text as="h1" variant="h2">
          Table
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Switch checked={striped} onChange={setStriped} label="Striped" />
          <Switch checked={stickyHeader} onChange={setStickyHeader} label="Sticky header" />
        </Stack>
        <Stack orientation="horizontal" gap={8} align="center" wrap>
          <SelectBar
            value={density}
            onChange={(v) => setDensity(v as TableDensity)}
            options={[
              { value: "default", label: "Default" },
              { value: "compact", label: "Compact" },
            ]}
          />
          <SelectBar
            value={gridLines}
            onChange={(v) => setGridLines(v as TableGridLines)}
            options={[
              { value: "default", label: "Horizontal" },
              { value: "both", label: "Both" },
              { value: "vertical", label: "Vertical" },
              { value: "none", label: "None" },
            ]}
          />
        </Stack>
      </div>

      <Table
        striped={striped}
        density={density}
        gridLines={gridLines}
        stickyHeader={stickyHeader}
        maxHeight={stickyHeader ? 260 : undefined}
      >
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
                <StatusPill
                  severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"}
                  shade="lighter"
                  pill
                >
                  {r.status}
                </StatusPill>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total: {ROWS.length} PoPs</TableCell>
            <TableCell>Avg {avgLatency}ms</TableCell>
            <TableCell>{ROWS.filter((r) => r.status === "online").length} online</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Stack>
  );
}
