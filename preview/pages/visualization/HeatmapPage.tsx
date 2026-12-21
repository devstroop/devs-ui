import { useState } from "react";
import { Breadcrumb, CheckBox, Heatmap, Stack, Text } from "../../../src";

const X_LABELS = ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"];
const Y_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const DATA = [
  [12, 18, 46, 78, 65, 30],
  [15, 22, 54, 84, 72, 36],
  [18, 25, 62, 92, 81, 42],
  [14, 20, 51, 88, 76, 38],
  [10, 16, 42, 68, 55, 24],
];

export function HeatmapPage() {
  const [showValues, setShowValues] = useState(true);
  const [selected, setSelected] = useState("Click any cell to inspect");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Heatmap", icon: "grid_on" },
          ]}
        />
        <Text as="h1" variant="h2">
          Heatmap
        </Text>
      </Stack>

      <div className="ui-preview-toolbar">
        <CheckBox checked={showValues} onChange={setShowValues} label="Show values" />
      </div>

      <div className="ui-preview-stage">
        <Stack gap={8}>
          <Heatmap
            xLabels={X_LABELS}
            yLabels={Y_LABELS}
            data={DATA}
            showValues={showValues}
            formatValue={(v) => `${v}%`}
            onCellClick={(e) => setSelected(`${e.yLabel} at ${e.xLabel}: ${e.value}%`)}
          />
          <Text variant="caption" muted>
            {selected}
          </Text>
        </Stack>
      </div>
    </Stack>
  );
}
