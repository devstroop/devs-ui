import { useMemo, useState } from "react";
import {
  Breadcrumb,
  Card,
  Heatmap,
  SelectBar,
  Slider,
  Stack,
  Text,
} from "../../../src";

const GRID = 12;
const LABELS = Array.from({ length: GRID }, (_, i) => String(i + 1));

function buildField(levels: number): number[][] {
  const rows: number[][] = [];
  for (let y = 0; y < GRID; y += 1) {
    const row: number[] = [];
    for (let x = 0; x < GRID; x += 1) {
      const dx1 = (x - 3.5) / 3.2;
      const dy1 = (y - 4.0) / 3.0;
      const dx2 = (x - 8.2) / 2.8;
      const dy2 = (y - 7.5) / 2.6;
      const raw =
        Math.exp(-(dx1 * dx1 + dy1 * dy1)) * 90 +
        Math.exp(-(dx2 * dx2 + dy2 * dy2)) * 75;
      const clamped = Math.max(0, Math.min(100, raw));
      const quantized = Math.round((clamped / 100) * levels) * (100 / levels);
      row.push(Math.round(quantized));
    }
    rows.push(row);
  }
  return rows;
}

export function ChartContourPage() {
  const [levels, setLevels] = useState(5);
  const [color, setColor] = useState("var(--dx-series-1)");
  const data = useMemo(() => buildField(levels), [levels]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Contour Chart", icon: "terrain" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Contour / Elevation Bands
        </Text>
        <Text style={{ color: "var(--dx-ink-muted)" }}>
          Quantized 2D scalar field rendered as contour elevation bands using `Heatmap`.
        </Text>
      </Stack>

      <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={color}
          onChange={setColor}
          options={[
            { value: "var(--dx-series-1)", label: "Primary" },
            { value: "var(--dx-series-4)", label: "Cool" },
            { value: "var(--dx-ok-dot)", label: "Terrain" },
            { value: "var(--dx-warn-dot)", label: "Thermal" },
          ]}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Text variant="subtitle2">Bands: {levels}</Text>
          <div style={{ width: 140 }}>
            <Slider min={3} max={10} value={levels} onChange={setLevels} aria-label="Contour bands" />
          </div>
        </div>
      </div>

      <Card>
        <Heatmap
          xLabels={LABELS}
          yLabels={LABELS}
          data={data}
          min={0}
          max={100}
          width={560}
          height={380}
          color={color}
          showValues
          formatValue={(v) => String(Math.round(v))}
        />
      </Card>
    </Stack>
  );
}
