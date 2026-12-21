import { useState } from "react";
import { ArcGauge, Breadcrumb, CheckBox, SelectBar, Slider, Stack, Text } from "../../../src";

const RANGES = [
  { from: 0, to: 50, color: "var(--ui-ok-dot)" },
  { from: 50, to: 80, color: "var(--ui-warn-dot)" },
  { from: 80, to: 100, color: "var(--ui-err-dot)" },
];

export function ArcGaugePage() {
  const [value, setValue] = useState(68);
  const [sweep, setSweep] = useState<"semi" | "wide">("semi");
  const [showTicks, setShowTicks] = useState(true);
  const [showTooltip, setShowTooltip] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "ArcGauge", icon: "speed" },
          ]}
        />
        <Text as="h1" variant="h2">
          ArcGauge
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={sweep}
          onChange={(v) => setSweep(v as "semi" | "wide")}
          options={[
            { value: "semi", label: "Semi-circle" },
            { value: "wide", label: "Wide arc" },
          ]}
        />
        <CheckBox checked={showTicks} onChange={setShowTicks} label="Show ticks" />
        <CheckBox checked={showTooltip} onChange={setShowTooltip} label="Hover tooltip" />
        <div style={{ width: 180 }}>
          <Slider value={value} min={0} max={100} onChange={setValue} aria-label="Gauge value" />
        </div>
      </div>

      <div className="ui-preview-stage">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
          <ArcGauge
            value={value}
            unit="%"
            label="CPU Utilization"
            startAngle={sweep === "semi" ? -90 : -130}
            endAngle={sweep === "semi" ? 90 : 130}
            ranges={RANGES}
            showTicks={showTicks}
            tickStep={25}
            showTooltip={showTooltip}
          />
          <ArcGauge
            value={Math.min(100, value + 14)}
            label="Custom Center"
            startAngle={sweep === "semi" ? -90 : -130}
            endAngle={sweep === "semi" ? 90 : 130}
            color="var(--ui-series-2)"
            showTooltip={showTooltip}
            centerContent={
              <Stack gap={0}>
                <Text variant="h3">{Math.min(100, value + 14)}%</Text>
                <Text variant="caption" muted>
                  Healthy
                </Text>
              </Stack>
            }
          />
        </div>
      </div>
    </Stack>
  );
}
