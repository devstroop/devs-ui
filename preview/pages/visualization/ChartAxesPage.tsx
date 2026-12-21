import { useState } from "react";
import {
  Breadcrumb,
  Chart,
  CheckBox,
  SelectBar,
  Stack,
  Text,
} from "../../../src";

const CATEGORIES = ["2020", "2021", "2022", "2023", "2024", "2025", "2026"];
const SERIES = [
  { name: "Requests", data: [12, 85, 420, 1800, 9500, 42000, 185000] },
  { name: "Baseline", data: [10, 40, 160, 640, 2560, 10240, 40960] },
];

export function ChartAxesPage() {
  const [scale, setScale] = useState<"linear" | "log">("log");
  const [inverted, setInverted] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [rotated, setRotated] = useState(false);
  const [showBand, setShowBand] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Chart Axes", icon: "straighten" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Axes & Scale
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={scale}
          onChange={(v) => setScale(v as "linear" | "log")}
          options={[
            { value: "linear", label: "Linear" },
            { value: "log", label: "Logarithmic" },
          ]}
        />
        <CheckBox checked={inverted} onChange={setInverted} label="Inverted axis" />
        <CheckBox checked={showGrid} onChange={setShowGrid} label="Show grid" />
        <CheckBox checked={rotated} onChange={setRotated} label="Rotate X labels" />
        <CheckBox checked={showBand} onChange={setShowBand} label="Reference band" />
      </div>

      <div className="ui-preview-stage">
        <Chart
          type="line"
          curve="smooth"
          categories={CATEGORIES}
          series={SERIES}
          showGrid={showGrid}
          xAxis={{ title: "Year", labelRotation: rotated ? -35 : 0 }}
          yAxis={{
            title: scale === "log" ? "Volume (log₁₀)" : "Volume",
            scale,
            inverted,
            formatValue: (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v))),
          }}
          referenceBands={
            showBand
              ? [{ from: 1000, to: 10000, label: "Growth Zone", color: "var(--ui-info-dot)" }]
              : undefined
          }
        />
      </div>
    </Stack>
  );
}
