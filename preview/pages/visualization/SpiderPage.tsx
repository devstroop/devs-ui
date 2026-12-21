import { useState } from "react";
import {
  Breadcrumb,
  CheckBox,
  SelectBar,
  Spider,
  Stack,
  Text,
  type SpiderGridShape,
  type SpiderLegendPosition,
  type SpiderMode,
} from "../../../src";

const AXES = ["Throughput", "Latency", "Reliability", "Security", "Cost", "DX"];
const SERIES = [
  { name: "v1.0", values: [72, 68, 84, 78, 65, 80] },
  { name: "v2.0", values: [92, 86, 94, 90, 82, 88] },
];

export function SpiderPage() {
  const [mode, setMode] = useState<SpiderMode>("radar");
  const [gridShape, setGridShape] = useState<SpiderGridShape>("polygon");
  const [legendPosition, setLegendPosition] = useState<SpiderLegendPosition>("bottom");
  const [showMarkers, setShowMarkers] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Spider", icon: "radar" },
          ]}
        />
        <Text as="h1" variant="h2">
          Spider
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={mode}
          onChange={(v) => setMode(v as SpiderMode)}
          options={[
            { value: "radar", label: "Radar" },
            { value: "polar", label: "Polar Columns" },
          ]}
        />
        <SelectBar
          value={gridShape}
          onChange={(v) => setGridShape(v as SpiderGridShape)}
          options={[
            { value: "polygon", label: "Polygon" },
            { value: "circle", label: "Circle" },
          ]}
        />
        <SelectBar
          value={legendPosition}
          onChange={(v) => setLegendPosition(v as SpiderLegendPosition)}
          options={[
            { value: "top", label: "Top" },
            { value: "bottom", label: "Bottom" },
            { value: "left", label: "Left" },
            { value: "right", label: "Right" },
          ]}
        />
        <CheckBox checked={showMarkers} onChange={setShowMarkers} label="Markers" />
      </div>

      <div className="ui-preview-stage">
        <Spider
          axes={AXES}
          series={SERIES}
          maxValue={100}
          mode={mode}
          gridShape={gridShape}
          legendPosition={legendPosition}
          showMarkers={showMarkers}
          formatValue={(v) => `${v}/100`}
        />
      </div>
    </Stack>
  );
}
