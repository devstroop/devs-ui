import { useState } from "react";
import {
  Breadcrumb,
  Card,
  CheckBox,
  SelectBar,
  Sparkline,
  Stack,
  Text,
  type SparklineCurve,
  type SparklineType,
} from "../../../src";

const POSITIVE = [12, 18, 15, 22, 28, 25, 34, 30, 38, 42];
const MIXED = [14, -8, 6, 18, -12, 9, 22, -5, 16, 24];

export function SparklinePage() {
  const [type, setType] = useState<SparklineType>("line");
  const [curve, setCurve] = useState<SparklineCurve>("smooth");
  const [showMinMax, setShowMinMax] = useState(true);
  const [showLast, setShowLast] = useState(true);
  const [showRef, setShowRef] = useState(true);
  const [showBand, setShowBand] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Sparkline", icon: "show_chart" },
          ]}
        />
        <Text as="h1" variant="h2">
          Sparkline
        </Text>
      </Stack>

      <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={type}
          onChange={(v) => setType(v as SparklineType)}
          options={[
            { value: "line", label: "Line" },
            { value: "area", label: "Area" },
            { value: "bar", label: "Bar" },
          ]}
        />
        <SelectBar
          value={curve}
          onChange={(v) => setCurve(v as SparklineCurve)}
          options={[
            { value: "linear", label: "Linear" },
            { value: "smooth", label: "Smooth" },
            { value: "step", label: "Step" },
          ]}
        />
        <CheckBox checked={showMinMax} onChange={setShowMinMax} label="Min / Max" />
        <CheckBox checked={showLast} onChange={setShowLast} label="Last point" />
        <CheckBox checked={showRef} onChange={setShowRef} label="Target line" />
        <CheckBox checked={showBand} onChange={setShowBand} label="Normal band" />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Card>
          <Stack gap={8}>
            <Text variant="caption" muted>
              Active Users (+18%)
            </Text>
            <Sparkline
              data={POSITIVE}
              type={type}
              curve={curve}
              width={200}
              height={48}
              highlightMinMax={showMinMax}
              showLastMarker={showLast}
              referenceLine={showRef ? 26 : undefined}
              bandRange={showBand ? [18, 32] : undefined}
              showTooltip
            />
          </Stack>
        </Card>

        <Card>
          <Stack gap={8}>
            <Text variant="caption" muted>
              Net Variance (positive / negative)
            </Text>
            <Sparkline
              data={MIXED}
              type={type === "line" ? "bar" : type}
              curve={curve}
              width={200}
              height={48}
              highlightMinMax={showMinMax}
              showLastMarker={showLast}
              referenceLine={showRef ? 10 : undefined}
              bandRange={showBand ? [-5, 10] : undefined}
              showTooltip
            />
          </Stack>
        </Card>
      </div>
    </Stack>
  );
}
