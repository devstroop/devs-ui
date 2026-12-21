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

const CATEGORIES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const OHLC_SERIES = [
  {
    name: "ACME",
    data: [112, 118, 115, 126, 122, 134],
    open: [108, 112, 120, 116, 128, 123],
    close: [112, 118, 114, 126, 121, 134],
    low: [104, 109, 110, 112, 118, 120],
    high: [116, 124, 123, 130, 131, 138],
    q1: [107, 112, 113, 116, 121, 124],
    median: [110, 116, 116, 122, 124, 130],
    q3: [114, 120, 120, 127, 128, 134],
  },
];
const WATERFALL_CATS = ["Start", "Product", "Services", "Infra", "Support", "Net"];
const WATERFALL_SERIES = [{ name: "Delta ($k)", data: [200, 85, 60, -45, -30, 90] }];

export function ChartFinancialPage() {
  const [chartType, setChartType] = useState<ChartType>("candlestick");
  const [showDataLabels, setShowDataLabels] = useState(false);
  const [showDataTable, setShowDataTable] = useState(false);

  const isWaterfall = chartType === "waterfall" || chartType === "horizontalWaterfall";

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Chart Financial", icon: "candlestick_chart" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Financial & Range
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={chartType}
          onChange={(v) => setChartType(v as ChartType)}
          options={[
            { value: "candlestick", label: "Candlestick" },
            { value: "ohlc", label: "OHLC" },
            { value: "boxPlot", label: "BoxPlot" },
            { value: "waterfall", label: "Waterfall" },
            { value: "horizontalWaterfall", label: "Horiz. Waterfall" },
          ]}
        />
        <CheckBox checked={showDataLabels} onChange={setShowDataLabels} label="Data labels" />
        <CheckBox checked={showDataTable} onChange={setShowDataTable} label="Data table" />
      </div>

      <div className="ui-preview-stage">
        <Chart
          type={chartType}
          categories={isWaterfall ? WATERFALL_CATS : CATEGORIES}
          series={isWaterfall ? WATERFALL_SERIES : OHLC_SERIES}
          showDataLabels={showDataLabels}
          showDataTable={showDataTable}
          yAxis={{
            title: isWaterfall ? "USD ($k)" : "Price ($)",
            formatValue: (v) => `$${Math.round(v)}`,
          }}
          referenceLines={
            isWaterfall ? undefined : [{ value: 125, label: "Resistance", color: "var(--ui-warn-dot)" }]
          }
        />
      </div>
    </Stack>
  );
}
