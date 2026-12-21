import { useMemo, useState } from "react";
import {
  Breadcrumb,
  DataGrid,
  SelectBar,
  SplitButton,
  Stack,
  StatusPill,
  Switch,
  Text,
  type DataGridColumn,
} from "../../../src";

interface PopRow extends Record<string, unknown> {
  id: string;
  name: string;
  region: string;
  latencyMs: number;
  status: "online" | "degraded" | "offline";
}

const ROWS: PopRow[] = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", latencyMs: 18, status: "online" },
  { id: "pop-2", name: "edge-beta", region: "eu-west", latencyMs: 142, status: "degraded" },
  { id: "pop-3", name: "edge-gamma", region: "us-east", latencyMs: 0, status: "offline" },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", latencyMs: 26, status: "online" },
  { id: "pop-5", name: "edge-epsilon", region: "us-west", latencyMs: 34, status: "online" },
];

const ONLINE_LATENCIES = ROWS.filter((r) => r.latencyMs > 0).map((r) => r.latencyMs);
const AVG_LATENCY = Math.round(
  ONLINE_LATENCIES.reduce((sum, n) => sum + n, 0) / Math.max(1, ONLINE_LATENCIES.length),
);

export function DataGridPage({ onAction }: { onAction: (msg: string) => void }) {
  const [density, setDensity] = useState<"default" | "compact">("default");
  const [gridLines, setGridLines] = useState<"horizontal" | "vertical" | "both" | "none">("horizontal");
  const [striped, setStriped] = useState(false);
  const [loading, setLoading] = useState(false);

  const columns = useMemo<DataGridColumn<PopRow>[]>(
    () => [
      {
        key: "id",
        header: "ID",
        sortable: true,
        footer: `${ROWS.length} POPs`,
        render: (r) => <span className="ui-mono">{r.id}</span>,
      },
      { key: "name", header: "Name", sortable: true, filterable: true, render: (r) => r.name },
      { key: "region", header: "Region", sortable: true, filterable: true, render: (r) => r.region },
      {
        key: "latencyMs",
        header: "Latency",
        sortable: true,
        align: "right",
        footer: `Avg ${AVG_LATENCY}ms`,
        render: (r) => <span className="ui-mono">{r.latencyMs}ms</span>,
      },
      {
        key: "status",
        header: "Status",
        filterable: true,
        render: (r) => (
          <StatusPill severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"} shade="lighter" pill>
            {r.status}
          </StatusPill>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        align: "right",
        render: (r) => (
          <SplitButton
            label="Inspect"
            onClick={() => onAction(`Inspect ${r.name}`)}
            items={[
              { key: "drain", label: "Drain", onClick: () => onAction(`Drain ${r.name}`) },
              { key: "rm", label: "Remove", severity: "danger", onClick: () => onAction(`Remove ${r.name}`) },
            ]}
          />
        ),
      },
    ],
    [onAction],
  );

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "DataGrid", icon: "table_rows" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DataGrid
        </Text>
      </Stack>
      <Stack gap={12}>
        <div className="ui-preview-toolbar">
          <Stack orientation="horizontal" gap={12} align="center" wrap>
            <Switch checked={striped} onChange={setStriped} label="Striped" />
            <Switch checked={loading} onChange={setLoading} label="Loading" />
          </Stack>
          <Stack orientation="horizontal" gap={8} align="center" wrap>
            <SelectBar
              value={density}
              onChange={(v) => setDensity(v as "default" | "compact")}
              options={[
                { value: "default", label: "Default" },
                { value: "compact", label: "Compact" },
              ]}
            />
            <SelectBar
              value={gridLines}
              onChange={(v) => setGridLines(v as "horizontal" | "vertical" | "both" | "none")}
              options={[
                { value: "horizontal", label: "Horizontal" },
                { value: "vertical", label: "Vertical" },
                { value: "both", label: "Both" },
                { value: "none", label: "None" },
              ]}
            />
          </Stack>
        </div>

        <DataGrid
          rows={ROWS}
          getRowKey={(r) => r.id}
          searchable
          density={density}
          striped={striped}
          gridLines={gridLines}
          loading={loading}
          selectionMode="multiple"
          allowRowSelectOnClick
          pageSize={4}
          ariaLabel="Edge POPs"
          columns={columns}
        />
      </Stack>
    </Stack>
  );
}
