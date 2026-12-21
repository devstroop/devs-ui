import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  DataFilter,
  Stack,
  Text,
  applyDataFilters,
  type DataFilterRule,
  type LogicalOperator,
} from "../../../src";

interface PopRow extends Record<string, unknown> {
  id: string;
  name: string;
  region: string;
  latencyMs: number;
}

const ROWS: PopRow[] = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", latencyMs: 18 },
  { id: "pop-2", name: "edge-beta", region: "eu-west", latencyMs: 142 },
  { id: "pop-3", name: "edge-gamma", region: "us-east", latencyMs: 0 },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", latencyMs: 26 },
];

export function DataFilterPage() {
  const [logic, setLogic] = useState<LogicalOperator>("and");
  const [rules, setRules] = useState<DataFilterRule[]>([
    { id: "r1", field: "region", operator: "contains", value: "ap" },
  ]);

  const filtered = applyDataFilters(ROWS, rules, logic);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "DataFilter", icon: "filter_alt" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DataFilter
        </Text>
      </Stack>
          <Stack gap={12}>
        <DataFilter
          fields={[
            { key: "name", label: "Name" },
            { key: "region", label: "Region" },
            { key: "latencyMs", label: "Latency (ms)", type: "number" },
          ]}
          logic={logic}
          rules={rules}
          onLogicChange={setLogic}
          onRulesChange={setRules}
        />
        <Stack orientation="horizontal" gap={8} align="center" wrap>
          <Text as="span" variant="caption" muted>
            Matched ({filtered.length}):
          </Text>
          {filtered.map((r) => (
            <Badge key={r.id} severity="info" shade="lighter" pill>
              {r.name} ({r.region} · {r.latencyMs}ms)
            </Badge>
          ))}
        </Stack>
      </Stack>
    </Stack>
  );
}
