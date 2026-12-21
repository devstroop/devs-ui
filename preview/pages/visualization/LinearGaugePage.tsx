import { useState } from "react";
import { Breadcrumb, CheckBox, LinearGauge, SelectBar, Slider, Stack, Text } from "../../../src";

const RANGES = [
  { from: 0, to: 50, color: "var(--ui-ok-dot)" },
  { from: 50, to: 80, color: "var(--ui-warn-dot)" },
  { from: 80, to: 100, color: "var(--ui-err-dot)" },
];

export function LinearGaugePage() {
  const [value, setValue] = useState(64);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [showTicks, setShowTicks] = useState(true);
  const [draggable, setDraggable] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "LinearGauge", icon: "linear_scale" },
          ]}
        />
        <Text as="h1" variant="h2">
          LinearGauge
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={orientation}
          onChange={(v) => setOrientation(v as "horizontal" | "vertical")}
          options={[
            { value: "horizontal", label: "Horizontal" },
            { value: "vertical", label: "Vertical" },
          ]}
        />
        <CheckBox checked={showTicks} onChange={setShowTicks} label="Show ticks" />
        <CheckBox checked={draggable} onChange={setDraggable} label="Draggable" />
        <div style={{ width: 180 }}>
          <Slider value={value} min={0} max={100} onChange={setValue} aria-label="Gauge value" />
        </div>
      </div>

      <div className="ui-preview-stage">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "center" }}>
          <LinearGauge
            value={value}
            orientation={orientation}
            label="Memory"
            unit="%"
            ranges={RANGES}
            showTicks={showTicks}
            tickStep={25}
            draggable={draggable}
            onValueChange={setValue}
          />
          <LinearGauge
            value={value}
            orientation={orientation}
            label="Actual vs Target"
            unit="%"
            color="var(--ui-series-2)"
            showTicks={showTicks}
            tickStep={25}
            pointers={[
              { value, color: "var(--ui-brand)" },
              { value: 85, color: "var(--ui-err-dot)" },
            ]}
          />
        </div>
      </div>
    </Stack>
  );
}
