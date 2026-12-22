import { useState } from "react";
import {
  Breadcrumb,
  Chart,
  CheckBox,
  SelectBar,
  Stack,
  Text,
  type ChartCurve,
  type ChartLegendPosition,
} from "../../../src";

const CATS = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6"];

export function ChartStylingPage() {
  const [curve, setCurve] = useState<ChartCurve>("smooth");
  const [legendPos, setLegendPos] = useState<ChartLegendPosition>("top");
  const [showCrossing, setShowCrossing] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showBands, setShowBands] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Styling Chart", icon: "palette" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Styling, Dual Axes & Annotations
        </Text>
        <Text style={{ color: "var(--dx-ink-muted)" }}>
          Combines custom `--dx-series-*` colors, secondary Y-axis (`yAxis2`), axis crossing, reference bands, and point annotations.
        </Text>
      </Stack>

      <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={curve}
          onChange={(v) => setCurve(v as ChartCurve)}
          options={[
            { value: "linear", label: "Linear" },
            { value: "smooth", label: "Smooth" },
            { value: "step", label: "Step" },
          ]}
        />
        <SelectBar
          value={legendPos}
          onChange={(v) => setLegendPos(v as ChartLegendPosition)}
          options={[
            { value: "top", label: "Top" },
            { value: "bottom", label: "Bottom" },
            { value: "left", label: "Left" },
            { value: "right", label: "Right" },
          ]}
        />
        <CheckBox checked={showCrossing} onChange={setShowCrossing} label="Axis crossing" />
        <CheckBox checked={showAnnotations} onChange={setShowAnnotations} label="Annotations" />
        <CheckBox checked={showBands} onChange={setShowBands} label="Reference band" />
      </div>

      <div className="dx-preview-stage">
        <Chart
          type="line"
          curve={curve}
          legendPosition={legendPos}
          categories={CATS}
          series={[
            { name: "Revenue ($k)", data: [120, 165, 140, 210, 195, 250], color: "var(--dx-series-1)" },
            { name: "Gross Margin %", data: [42, 48, 44, 56, 53, 61], color: "var(--dx-series-5)", yAxisIndex: 1 },
          ]}
          xAxis={{ title: "Quarter", crossing: showCrossing ? 2 : undefined }}
          yAxis={{
            title: "Revenue ($k)",
            crossing: showCrossing ? 150 : undefined,
            formatValue: (v) => `$${Math.round(v)}k`,
          }}
          yAxis2={{
            title: "Margin %",
            min: 0,
            max: 80,
            formatValue: (v) => `${Math.round(v)}%`,
          }}
          referenceBands={
            showBands
              ? [{ from: 160, to: 220, label: "Target Range", color: "var(--dx-ok-dot)" }]
              : undefined
          }
          annotations={
            showAnnotations
              ? [
                  { categoryIndex: 3, value: 210, label: "Launch", color: "var(--dx-series-2)" },
                  { categoryIndex: 5, value: 250, label: "Record", color: "var(--dx-ok-dot)" },
                ]
              : undefined
          }
        />
      </div>
    </Stack>
  );
}
