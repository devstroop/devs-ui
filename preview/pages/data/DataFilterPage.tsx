import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  DataFilter,
  DataGrid,
  SelectBar,
  Stack,
  StatusPill,
  Switch,
  Text,
  applyDataFilters,
  type DataFilterField,
  type DataFilterRule,
  type DataFilterCaseSensitivity,
  type LogicalOperator,
} from "../../../src";

interface PopRow extends Record<string, unknown> {
  id: string;
  name: string;
  region: string;
  status: "online" | "degraded" | "offline";
  latencyMs: number;
  deployedAt: string;
  tlsEnabled: boolean;
}

const ROWS: PopRow[] = [
  { id: "pop-1", name: "Edge-Alpha", region: "ap-south", status: "online", latencyMs: 18, deployedAt: "2026-01-12", tlsEnabled: true },
  { id: "pop-2", name: "edge-beta", region: "eu-west", status: "degraded", latencyMs: 142, deployedAt: "2026-02-04", tlsEnabled: true },
  { id: "pop-3", name: "edge-gamma", region: "us-east", status: "offline", latencyMs: 0, deployedAt: "2025-11-20", tlsEnabled: false },
  { id: "pop-4", name: "Edge-Delta", region: "ap-northeast", status: "online", latencyMs: 26, deployedAt: "2026-03-01", tlsEnabled: true },
  { id: "pop-5", name: "edge-epsilon", region: "us-west", status: "online", latencyMs: 34, deployedAt: "2026-02-19", tlsEnabled: true },
];

const FIELDS: DataFilterField[] = [
  { key: "name", label: "Name", type: "string" },
  {
    key: "region",
    label: "Region",
    options: [
      { value: "ap-south", label: "ap-south" },
      { value: "ap-northeast", label: "ap-northeast" },
      { value: "eu-west", label: "eu-west" },
      { value: "us-east", label: "us-east" },
      { value: "us-west", label: "us-west" },
    ],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { value: "online", label: "Online" },
      { value: "degraded", label: "Degraded" },
      { value: "offline", label: "Offline" },
    ],
  },
  { key: "latencyMs", label: "Latency (ms)", type: "number" },
  { key: "deployedAt", label: "Deployed Date", type: "date" },
  { key: "tlsEnabled", label: "TLS Enabled", type: "boolean" },
];

export function DataFilterPage() {
  const [logic, setLogic] = useState<LogicalOperator>("and");
  const [autoApply, setAutoApply] = useState(true);
  const [caseSensitivity, setCaseSensitivity] = useState<DataFilterCaseSensitivity>("caseInsensitive");
  const [rules, setRules] = useState<DataFilterRule[]>([
    { id: "r1", field: "status", operator: "in", value: "online,degraded" },
    {
      id: "g1",
      field: "",
      operator: "equals",
      value: "",
      logic: "or",
      rules: [
        { id: "r2", field: "latencyMs", operator: "lt", value: "50" },
        { id: "r3", field: "region", operator: "equals", value: "eu-west" },
      ],
    },
  ]);

  const filtered = applyDataFilters(ROWS, rules, logic, FIELDS, {
    filterCaseSensitivity: caseSensitivity,
  });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "DataFilter", icon: "filter_alt" },
          ]}
        />
        <Text as="h1" variant="h2">
          DataFilter
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Switch checked={autoApply} onChange={setAutoApply} label="Auto-apply" />
          <SelectBar
            value={caseSensitivity}
            onChange={(v) => setCaseSensitivity(v as DataFilterCaseSensitivity)}
            options={[
              { value: "caseInsensitive", label: "Case Insensitive" },
              { value: "default", label: "Case Sensitive" },
            ]}
          />
        </Stack>
        <Badge severity="info" shade="lighter" pill>
          {filtered.length} / {ROWS.length} matched
        </Badge>
      </div>

      <DataFilter
        fields={FIELDS}
        logic={logic}
        rules={rules}
        allowGroups
        autoApply={autoApply}
        showClearButton
        filterCaseSensitivity={caseSensitivity}
        onLogicChange={setLogic}
        onRulesChange={setRules}
      />

      <DataGrid
        rows={filtered}
        getRowKey={(r) => r.id}
        paginated={false}
        density="compact"
        columns={[
          { key: "id", header: "ID", render: (r) => <span className="ui-mono">{r.id}</span> },
          { key: "name", header: "Name", render: (r) => r.name },
          { key: "region", header: "Region", render: (r) => r.region },
          { key: "latencyMs", header: "Latency", align: "right", render: (r) => `${r.latencyMs}ms` },
          { key: "deployedAt", header: "Deployed", render: (r) => r.deployedAt },
          { key: "tlsEnabled", header: "TLS", render: (r) => (r.tlsEnabled ? "Yes" : "No") },
          {
            key: "status",
            header: "Status",
            render: (r) => (
              <StatusPill
                severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"}
                shade="lighter"
                pill
              >
                {r.status}
              </StatusPill>
            ),
          },
        ]}
      />
    </Stack>
  );
}
