import { useState } from "react";
import { Breadcrumb, CheckBox, Stack, Text, Treemap } from "../../../src";

const ITEMS = [
  { id: "compute", label: "Compute", value: 420 },
  { id: "storage", label: "Storage", value: 260 },
  { id: "network", label: "Network", value: 185 },
  { id: "db", label: "Database", value: 140 },
  { id: "cache", label: "Cache", value: 78 },
  { id: "obs", label: "Observability", value: 54 },
];

export function TreemapPage() {
  const [showValues, setShowValues] = useState(true);
  const [selected, setSelected] = useState("Click any block to inspect");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Treemap", icon: "dashboard" },
          ]}
        />
        <Text as="h1" variant="h2">
          Treemap
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <CheckBox checked={showValues} onChange={setShowValues} label="Show values" />
      </div>

      <div className="ui-preview-stage">
        <Stack gap={8}>
          <Treemap
            items={ITEMS}
            showValues={showValues}
            formatValue={(v) => `$${v}`}
            onItemClick={(item) => setSelected(`${item.label}: $${item.value}/mo`)}
          />
          <Text variant="caption" muted>
            {selected}
          </Text>
        </Stack>
      </div>
    </Stack>
  );
}
