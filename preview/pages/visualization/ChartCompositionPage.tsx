import { useState } from "react";
import {
  Breadcrumb,
  Chart,
  CheckBox,
  SelectBar,
  Stack,
  Text,
  type ChartType,
} from "../../../src";

const FUNNEL_CATS = ["Visited", "Signed Up", "Activated", "Subscribed", "Expanded"];
const FUNNEL_SERIES = [{ name: "Users", data: [1000, 620, 410, 195, 84] }];
const STACK_CATS = ["Q1", "Q2", "Q3", "Q4"];
const STACK_SERIES = [
  { name: "Web", data: [42, 48, 51, 56] },
  { name: "Mobile", data: [31, 34, 38, 42] },
  { name: "API", data: [18, 22, 25, 29] },
];

export function ChartCompositionPage() {
  const [chartType, setChartType] = useState<ChartType>("donut");
  const [semiCircle, setSemiCircle] = useState(false);
  const [showDataLabels, setShowDataLabels] = useState(true);

  const isRadial = chartType === "pie" || chartType === "donut";
  const isStacked = chartType === "fullStackedBar" || chartType === "fullStackedArea";

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Chart Composition", icon: "pie_chart" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Composition & Funnel
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={chartType}
          onChange={(v) => setChartType(v as ChartType)}
          options={[
            { value: "donut", label: "Donut" },
            { value: "pie", label: "Pie" },
            { value: "funnel", label: "Funnel" },
            { value: "pyramid", label: "Pyramid" },
            { value: "fullStackedBar", label: "100% Bar" },
            { value: "fullStackedArea", label: "100% Area" },
          ]}
        />
        <CheckBox checked={showDataLabels} onChange={setShowDataLabels} label="Data labels" />
        {isRadial ? (
          <CheckBox checked={semiCircle} onChange={setSemiCircle} label="Semi-circle" />
        ) : null}
      </div>

      <div className="ui-preview-stage">
        <Chart
          type={chartType}
          categories={isStacked ? STACK_CATS : FUNNEL_CATS}
          series={isStacked ? STACK_SERIES : FUNNEL_SERIES}
          semiCircle={semiCircle}
          padAngle={isRadial ? 2 : 0}
          showDataLabels={showDataLabels}
          centerLabel={chartType === "donut" ? "2,309" : undefined}
        />
      </div>
    </Stack>
  );
}
