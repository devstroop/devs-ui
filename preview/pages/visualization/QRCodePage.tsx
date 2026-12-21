import { useState } from "react";
import {
  Breadcrumb,
  QRCode,
  SelectBar,
  Slider,
  Stack,
  Text,
  TextBox,
  type QRCodeErrorCorrection,
} from "../../../src";

const PRESETS = [
  { value: "default", label: "Default", fg: "var(--ui-ink-primary)" },
  { value: "brand", label: "Brand", fg: "var(--ui-brand)" },
  { value: "series", label: "Series", fg: "var(--ui-series-2)" },
];

export function QRCodePage() {
  const [value, setValue] = useState("DEVS-UI-2026-QR-DEMO");
  const [level, setLevel] = useState<QRCodeErrorCorrection>("M");
  const [size, setSize] = useState(180);
  const [preset, setPreset] = useState("default");

  const activeFg = PRESETS.find((p) => p.value === preset)?.fg ?? "var(--ui-ink-primary)";

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "QRCode", icon: "qr_code_2" },
          ]}
        />
        <Text as="h1" variant="h2">
          QRCode
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <div style={{ width: 240 }}>
          <TextBox value={value} onChange={setValue} aria-label="QR payload" />
        </div>
        <SelectBar
          value={level}
          onChange={(v) => setLevel(v as QRCodeErrorCorrection)}
          options={[
            { value: "L", label: "ECC L" },
            { value: "M", label: "ECC M" },
            { value: "Q", label: "ECC Q" },
            { value: "H", label: "ECC H" },
          ]}
        />
        <SelectBar
          value={preset}
          onChange={setPreset}
          options={PRESETS.map((p) => ({ value: p.value, label: p.label }))}
        />
        <div style={{ width: 160 }}>
          <Slider value={size} min={100} max={260} onChange={setSize} aria-label="QR size" />
        </div>
      </div>

      <div className="ui-preview-stage">
        <QRCode value={value} level={level} size={size} fgColor={activeFg} label={value || "Empty"} />
      </div>
    </Stack>
  );
}
