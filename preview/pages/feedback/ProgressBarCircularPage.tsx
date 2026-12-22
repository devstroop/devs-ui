import { useState } from "react";
import {
  Breadcrumb,
  FormField,
  ProgressBarCircular,
  Slider,
  Stack,
  Text,
  Toc,
  type ProgressBarCircularSize,
  type ProgressBarSeverity,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SEVERITIES: ProgressBarSeverity[] = [
  "primary",
  "secondary",
  "base",
  "info",
  "success",
  "warning",
  "danger",
  "light",
  "dark",
];

const SIZES: ProgressBarCircularSize[] = ["xs", "sm", "md", "lg"];

export function ProgressBarCircularPage() {
  const [value, setValue] = useState(55);
  const [bufferValue, setBufferValue] = useState(80);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "ProgressBarCircular", icon: "progress_activity" },
              ]}
            />
            <Text as="h1" variant="h2">
              ProgressBarCircular
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="interactive-determinate-buffer" title="Interactive Determinate & Buffer Ring">
              <Stack orientation="horizontal" gap={24} align="center" wrap>
                <ProgressBarCircular
                  value={value}
                  bufferValue={bufferValue}
                  size="lg"
                  severity="primary"
                  aria-label="Sync progress"
                />
                <Stack gap={12} style={{ flex: 1, minWidth: 220 }}>
                  <FormField label={`Value (${value}%)`}>
                    <Slider value={value} min={0} max={100} onChange={setValue} />
                  </FormField>
                  <FormField label={`Buffer (${bufferValue}%)`}>
                    <Slider value={bufferValue} min={0} max={100} onChange={setBufferValue} />
                  </FormField>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="semantic-severities" title="Semantic Severities">
              <Stack orientation="horizontal" gap={20} align="center" wrap>
                {SEVERITIES.map((severity, idx) => (
                  <Stack key={severity} gap={6} align="center">
                    <ProgressBarCircular severity={severity} value={28 + idx * 8} showValue />
                    <Text variant="caption" muted>
                      {severity}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="sizes-min-max-template" title="Named Sizes, Min/Max, Template & Indeterminate">
              <Stack orientation="horizontal" gap={24} align="center" wrap>
                {SIZES.map((size) => (
                  <Stack key={size} gap={6} align="center">
                    <ProgressBarCircular size={size} value={68} severity="primary" />
                    <Text variant="caption" muted>
                      size=&quot;{size}&quot;
                    </Text>
                  </Stack>
                ))}
                <Stack gap={6} align="center">
                  <ProgressBarCircular
                    value={50}
                    min={20}
                    max={80}
                    bufferValue={68}
                    unit=" MB"
                    size="lg"
                    severity="info"
                  />
                  <Text variant="caption" muted>
                    min/max + buffer
                  </Text>
                </Stack>
                <Stack gap={6} align="center">
                  <ProgressBarCircular
                    value={75}
                    size="lg"
                    severity="success"
                    template={
                      <Text as="span" variant="caption" mono>
                        3/4
                      </Text>
                    }
                  />
                  <Text variant="caption" muted>
                    template
                  </Text>
                </Stack>
                <Stack gap={6} align="center">
                  <ProgressBarCircular mode="indeterminate" size="md" severity="warning" />
                  <Text variant="caption" muted>
                    indeterminate
                  </Text>
                </Stack>
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>
      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "interactive-determinate-buffer", label: "Interactive Determinate & Buffer" },
            { id: "semantic-severities", label: "Semantic Severities" },
            { id: "sizes-min-max-template", label: "Sizes, Min/Max, Template & Indeterminate" },
          ]}
        />
      </aside>
    </div>
  );
}
