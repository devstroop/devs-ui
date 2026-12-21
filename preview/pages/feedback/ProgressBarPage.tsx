import { useState } from "react";
import {
  Breadcrumb,
  Button,
  FormField,
  ProgressBar,
  Slider,
  Stack,
  Text,
  Toc,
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

export function ProgressBarPage() {
  const [value, setValue] = useState(55);
  const [bufferValue, setBufferValue] = useState(80);
  const [visible, setVisible] = useState(true);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "ProgressBar", icon: "linear_scale" },
              ]}
            />
            <Text as="h1" variant="h2">
              ProgressBar
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="interactive-determinate-buffer" title="Interactive Determinate & Buffer">
              <Stack gap={16}>
                <ProgressBar
                  value={value}
                  bufferValue={bufferValue}
                  severity="primary"
                  showValue
                  aria-label="Upload progress"
                />
                <Stack orientation="horizontal" gap={16} wrap align="end">
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <FormField label={`Value (${value}%)`}>
                      <Slider value={value} min={0} max={100} onChange={setValue} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <FormField label={`Buffer (${bufferValue}%)`}>
                      <Slider value={bufferValue} min={0} max={100} onChange={setBufferValue} />
                    </FormField>
                  </div>
                  <Stack orientation="horizontal" gap={8}>
                    <Button size="sm" onClick={() => setValue((v) => Math.max(0, v - 10))}>
                      -10%
                    </Button>
                    <Button size="sm" onClick={() => setValue((v) => Math.min(100, v + 10))}>
                      +10%
                    </Button>
                  </Stack>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="semantic-severities" title="Semantic Severities">
              <Stack gap={12}>
                {SEVERITIES.map((severity, idx) => (
                  <Stack key={severity} gap={4}>
                    <Text variant="caption" muted>
                      {severity}
                    </Text>
                    <ProgressBar severity={severity} value={30 + idx * 8} showValue />
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="unit-template-indeterminate" title="Custom Unit, Template, Indeterminate & Visible">
              <Stack gap={16}>
                <ProgressBar
                  value={640}
                  min={0}
                  max={1024}
                  unit=" MB"
                  severity="success"
                  showValue
                />
                <ProgressBar
                  value={7}
                  min={0}
                  max={10}
                  severity="warning"
                  template={
                    <Text as="span" variant="caption" mono>
                      7 / 10 steps
                    </Text>
                  }
                />
                <ProgressBar mode="indeterminate" severity="primary" aria-label="Loading" />
                <Stack orientation="horizontal" gap={12} align="center">
                  <Button size="sm" onClick={() => setVisible((v) => !v)}>
                    {visible ? "Hide bar" : "Show bar"}
                  </Button>
                  <ProgressBar value={82} severity="success" visible={visible} showValue />
                </Stack>
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "interactive-determinate-buffer", label: "Interactive Determinate & Buffer" },
            { id: "semantic-severities", label: "Semantic Severities" },
            { id: "unit-template-indeterminate", label: "Unit, Template, Indeterminate & Visible" },
          ]}
        />
      </aside>
    </div>
  );
}
