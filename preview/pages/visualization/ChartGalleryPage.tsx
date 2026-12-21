import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Chart,
  SelectBar,
  Stack,
  Text,
  type ChartSeries,
  type ChartType,
} from "../../../src";

const CATS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const MULTI_SERIES: ChartSeries[] = [
  { name: "Revenue", data: [120, 165, 148, 210, 192, 240] },
  { name: "Cost", data: [80, 96, 102, 130, 125, 148] },
];
const SINGLE_SERIES: ChartSeries[] = [
  { name: "Value", data: [120, 185, 142, 210, 95, 165] },
];
const RANGE_SERIES: ChartSeries[] = [
  {
    name: "Price",
    data: [112, 118, 115, 126, 122, 134],
    open: [108, 112, 120, 116, 128, 123],
    close: [112, 118, 114, 126, 121, 134],
    low: [104, 109, 110, 112, 118, 120],
    high: [116, 124, 123, 130, 131, 138],
    q1: [107, 112, 113, 116, 121, 124],
    median: [110, 116, 116, 122, 124, 130],
    q3: [114, 120, 120, 127, 128, 134],
    target: [115, 120, 120, 122, 125, 130],
  },
];
const BUBBLE_SERIES: ChartSeries[] = [
  { name: "Segments", data: [42, 78, 55, 92, 64, 86], sizes: [12, 28, 18, 36, 22, 30] },
];
const WATERFALL_SERIES: ChartSeries[] = [
  { name: "Delta", data: [150, 65, -40, 85, -30, 50] },
];

type GroupKey = "all" | "line" | "bar" | "statistical" | "financial" | "composition";

interface GalleryItem {
  type: ChartType;
  label: string;
  group: Exclude<GroupKey, "all">;
  series: ChartSeries[];
}

const GALLERY_ITEMS: GalleryItem[] = [
  { type: "line", label: "Line", group: "line", series: MULTI_SERIES },
  { type: "area", label: "Area", group: "line", series: MULTI_SERIES },
  { type: "stackedLine", label: "Stacked Line", group: "line", series: MULTI_SERIES },
  { type: "fullStackedLine", label: "Full Stacked Line", group: "line", series: MULTI_SERIES },
  { type: "stackedArea", label: "Stacked Area", group: "line", series: MULTI_SERIES },
  { type: "fullStackedArea", label: "Full Stacked Area", group: "line", series: MULTI_SERIES },
  { type: "rangeArea", label: "Range Area", group: "line", series: RANGE_SERIES },
  { type: "rangeStepArea", label: "Range Step Area", group: "line", series: RANGE_SERIES },

  { type: "bar", label: "Bar", group: "bar", series: MULTI_SERIES },
  { type: "column", label: "Column", group: "bar", series: MULTI_SERIES },
  { type: "stackedBar", label: "Stacked Bar", group: "bar", series: MULTI_SERIES },
  { type: "fullStackedBar", label: "Full Stacked Bar", group: "bar", series: MULTI_SERIES },
  { type: "horizontalBar", label: "Horizontal Bar", group: "bar", series: MULTI_SERIES },
  { type: "horizontalStackedBar", label: "Horizontal Stacked", group: "bar", series: MULTI_SERIES },
  { type: "horizontalFullStackedBar", label: "Horizontal Full Stacked", group: "bar", series: MULTI_SERIES },
  { type: "rangeColumn", label: "Range Column", group: "bar", series: RANGE_SERIES },
  { type: "rangeBar", label: "Range Bar", group: "bar", series: RANGE_SERIES },
  { type: "bullet", label: "Bullet", group: "bar", series: RANGE_SERIES },

  { type: "scatter", label: "Scatter", group: "statistical", series: MULTI_SERIES },
  { type: "scatterLine", label: "Scatter Line", group: "statistical", series: MULTI_SERIES },
  { type: "bubble", label: "Bubble", group: "statistical", series: BUBBLE_SERIES },
  { type: "histogram", label: "Histogram", group: "statistical", series: SINGLE_SERIES },
  { type: "pareto", label: "Pareto", group: "statistical", series: SINGLE_SERIES },
  { type: "boxPlot", label: "BoxPlot", group: "statistical", series: RANGE_SERIES },

  { type: "candlestick", label: "Candlestick", group: "financial", series: RANGE_SERIES },
  { type: "ohlc", label: "OHLC", group: "financial", series: RANGE_SERIES },
  { type: "highLow", label: "High-Low", group: "financial", series: RANGE_SERIES },
  { type: "waterfall", label: "Waterfall", group: "financial", series: WATERFALL_SERIES },
  { type: "horizontalWaterfall", label: "Horiz. Waterfall", group: "financial", series: WATERFALL_SERIES },

  { type: "pie", label: "Pie", group: "composition", series: SINGLE_SERIES },
  { type: "donut", label: "Donut", group: "composition", series: SINGLE_SERIES },
  { type: "funnel", label: "Funnel", group: "composition", series: SINGLE_SERIES },
  { type: "pyramid", label: "Pyramid", group: "composition", series: SINGLE_SERIES },
];

export function ChartGalleryPage() {
  const [group, setGroup] = useState<GroupKey>("all");
  const visible = group === "all" ? GALLERY_ITEMS : GALLERY_ITEMS.filter((i) => i.group === group);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Chart Gallery", icon: "grid_view" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Gallery (33 Modes)
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Every built-in `ChartType` mode rendered side by side using `--ui-series-*` tokens.
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={group}
          onChange={(v) => setGroup(v as GroupKey)}
          options={[
            { value: "all", label: `All (${GALLERY_ITEMS.length})` },
            { value: "line", label: "Line & Area (8)" },
            { value: "bar", label: "Bar & Column (10)" },
            { value: "statistical", label: "Statistical (6)" },
            { value: "financial", label: "Financial (5)" },
            { value: "composition", label: "Composition (4)" },
          ]}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: 12,
        }}
      >
        {visible.map((item) => (
          <Card key={item.type}>
            <Stack gap={6}>
              <Text variant="subtitle2" style={{ color: "var(--ui-ink-secondary)" }}>
                {item.label} <span style={{ color: "var(--ui-ink-muted)" }}>({item.type})</span>
              </Text>
              <Chart
                type={item.type}
                categories={CATS}
                series={item.series}
                width={320}
                height={180}
                showLegend={false}
                animated={false}
              />
            </Stack>
          </Card>
        ))}
      </div>
    </Stack>
  );
}
