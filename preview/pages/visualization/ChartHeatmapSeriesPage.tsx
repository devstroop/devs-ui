import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Chart,
  Heatmap,
  Stack,
  Text,
} from "../../../src";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["00h", "06h", "12h", "18h"];
const MATRIX = [
  [18, 22, 19, 25, 29, 41, 34],
  [24, 31, 28, 35, 42, 48, 39],
  [68, 74, 71, 79, 86, 62, 54],
  [52, 58, 63, 60, 72, 81, 69],
];

export function ChartHeatmapSeriesPage() {
  const [selectedDay, setSelectedDay] = useState<number>(4);

  const daySeries = MATRIX.map((row) => row[selectedDay] ?? 0);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Heatmap Series", icon: "grid_on" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Heatmap Series Drilldown
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Click any cell in the matrix to inspect that day's distribution in the companion column chart.
        </Text>
      </Stack>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Card style={{ flex: "1 1 420px" }}>
          <Stack gap={8}>
            <Text variant="subtitle2">Weekly Load Matrix (%)</Text>
            <Heatmap
              xLabels={DAYS}
              yLabels={SLOTS}
              data={MATRIX}
              min={0}
              max={100}
              width={480}
              height={240}
              color="var(--ui-series-1)"
              showValues
              formatValue={(v) => `${v}%`}
              onCellClick={({ colIndex }) => setSelectedDay(colIndex)}
            />
          </Stack>
        </Card>

        <Card style={{ flex: "1 1 320px" }}>
          <Stack gap={8}>
            <Text variant="subtitle2">Selected Day: {DAYS[selectedDay]}</Text>
            <Chart
              type="column"
              categories={SLOTS}
              series={[{ name: `${DAYS[selectedDay]} Load (%)`, data: daySeries, color: "var(--ui-series-2)" }]}
              width={360}
              height={240}
              showLegend={false}
              yAxis={{ min: 0, max: 100, formatValue: (v) => `${Math.round(v)}%` }}
            />
          </Stack>
        </Card>
      </div>
    </Stack>
  );
}
