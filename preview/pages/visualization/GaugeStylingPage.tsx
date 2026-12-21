import { useState } from "react";
import {
  ArcGauge,
  Breadcrumb,
  Card,
  CheckBox,
  LinearGauge,
  RadialGauge,
  SelectBar,
  Slider,
  Stack,
  Text,
} from "../../../src";

const PRESETS = {
  telemetry: {
    label: "Telemetry",
    color: "var(--ui-series-1)",
    ranges: [
      { from: 0, to: 50, color: "var(--ui-ok-dot)" },
      { from: 50, to: 80, color: "var(--ui-warn-dot)" },
      { from: 80, to: 100, color: "var(--ui-err-dot)" },
    ],
  },
  ocean: {
    label: "Cool Scale",
    color: "var(--ui-series-4)",
    ranges: [
      { from: 0, to: 40, color: "var(--ui-series-4)" },
      { from: 40, to: 75, color: "var(--ui-series-2)" },
      { from: 75, to: 100, color: "var(--ui-series-6)" },
    ],
  },
  minimal: {
    label: "Minimal",
    color: "var(--ui-ink-primary)",
    ranges: undefined,
  },
} as const;

type PresetKey = keyof typeof PRESETS;

export function GaugeStylingPage() {
  const [value, setValue] = useState(68);
  const [preset, setPreset] = useState<PresetKey>("telemetry");
  const [showTicks, setShowTicks] = useState(true);
  const [tickPosition, setTickPosition] = useState<"inner" | "outer">("outer");
  const current = PRESETS[preset];

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Styling Gauge", icon: "speed" },
          ]}
        />
        <Text as="h1" variant="h2">
          Gauges — Styling Showcase
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Token-based styling presets across `ArcGauge`, `RadialGauge`, and `LinearGauge`.
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={preset}
          onChange={(v) => setPreset(v as PresetKey)}
          options={[
            { value: "telemetry", label: "Telemetry" },
            { value: "ocean", label: "Cool Scale" },
            { value: "minimal", label: "Minimal" },
          ]}
        />
        <SelectBar
          value={tickPosition}
          onChange={(v) => setTickPosition(v as "inner" | "outer")}
          options={[
            { value: "outer", label: "Outer ticks" },
            { value: "inner", label: "Inner ticks" },
          ]}
        />
        <CheckBox checked={showTicks} onChange={setShowTicks} label="Show ticks" />
        <div style={{ width: 180 }}>
          <Slider min={0} max={100} value={value} onChange={setValue} aria-label="Gauge value" />
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Card style={{ flex: "1 1 240px", display: "flex", justifyContent: "center" }}>
          <ArcGauge
            value={value}
            size={200}
            strokeWidth={16}
            color={current.color}
            ranges={current.ranges ? [...current.ranges] : undefined}
            showTicks={showTicks}
            tickStep={25}
            label="Arc Load"
            unit="%"
          />
        </Card>

        <Card style={{ flex: "1 1 240px", display: "flex", justifyContent: "center" }}>
          <RadialGauge
            value={value}
            size={200}
            ranges={current.ranges ? [...current.ranges] : undefined}
            showTicks={showTicks}
            tickStep={20}
            tickPosition={tickPosition}
            label="Radial PSI"
            unit="%"
          />
        </Card>

        <Card style={{ flex: "1 1 300px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LinearGauge
            value={value}
            length={260}
            thickness={14}
            ranges={current.ranges ? [...current.ranges] : undefined}
            showTicks={showTicks}
            tickStep={25}
            draggable
            onValueChange={setValue}
            label="Linear Capacity"
            unit="%"
          />
        </Card>
      </div>
    </Stack>
  );
}
