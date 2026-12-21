import { useState } from "react";
import { Breadcrumb, CheckBox, RadialGauge, SelectBar, Slider, Stack, Text } from "../../../src";

const RANGES = [
  { from: 0, to: 50, color: "var(--ui-ok-dot)" },
  { from: 50, to: 80, color: "var(--ui-warn-dot)" },
  { from: 80, to: 100, color: "var(--ui-err-dot)" },
];

export function RadialGaugePage() {
  const [value, setValue] = useState(62);
  const [tickPosition, setTickPosition] = useState<"inner" | "outer">("inner");
  const [showTicks, setShowTicks] = useState(true);
  const [pointerShape, setPointerShape] = useState<"line" | "needle">("needle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "RadialGauge", icon: "donut_large" },
          ]}
        />
        <Text as="h1" variant="h2">
          RadialGauge
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={pointerShape}
          onChange={(v) => setPointerShape(v as "line" | "needle")}
          options={[
            { value: "needle", label: "Needle" },
            { value: "line", label: "Line" },
          ]}
        />
        <SelectBar
          value={tickPosition}
          onChange={(v) => setTickPosition(v as "inner" | "outer")}
          options={[
            { value: "inner", label: "Inner ticks" },
            { value: "outer", label: "Outer ticks" },
          ]}
        />
        <CheckBox checked={showTicks} onChange={setShowTicks} label="Show ticks" />
        <div style={{ width: 180 }}>
          <Slider value={value} min={0} max={100} onChange={setValue} aria-label="Gauge value" />
        </div>
      </div>

      <div className="ui-preview-stage">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
          <RadialGauge
            value={value}
            unit="%"
            label="Load"
            ranges={RANGES}
            showTicks={showTicks}
            tickStep={25}
            tickPosition={tickPosition}
            pointers={[{ value, shape: pointerShape, color: "var(--ui-ink-primary)" }]}
          />
          <RadialGauge
            value={value}
            label="Current vs SLA"
            startAngle={-135}
            endAngle={135}
            showTicks={showTicks}
            tickStep={20}
            tickPosition={tickPosition}
            formatValue={(v) => `${v}%`}
            pointers={[
              { value, shape: pointerShape, color: "var(--ui-brand)" },
              { value: 85, shape: "line", color: "var(--ui-err-dot)", width: 2 },
            ]}
          />
        </div>
      </div>
    </Stack>
  );
}
