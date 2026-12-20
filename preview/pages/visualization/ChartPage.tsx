import { useState } from "react";
import { Breadcrumb, Chart, SelectBar, Stack, Text, type ChartType } from "../../../src";

export function ChartPage() {
  const [chartType, setChartType] = useState<ChartType>("line");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Visualization", icon: "monitoring" },
              { label: "Chart", icon: "bar_chart" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Chart
        </Text>
      </Stack>
      <Stack gap={12}>
        <div className="ui-preview-toolbar">
          <SelectBar
            value={chartType}
            onChange={(v) => setChartType(v as ChartType)}
            options={[
              { value: "line", label: "Line" },
              { value: "area", label: "Area" },
              { value: "bar", label: "Bar" },
            ]}
          />
        </div>

        <div className="ui-preview-stage">
          <Chart
            type={chartType}
            categories={["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"]}
            series={[
              { name: "Ingress (req/s)", data: [120, 180, 340, 490, 410, 290] },
              { name: "Egress (req/s)", data: [95, 140, 260, 380, 330, 220] },
            ]}
          />
        </div>
      </Stack>
    </Stack>
  );
}
