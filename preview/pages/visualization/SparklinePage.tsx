import { Breadcrumb, Sparkline, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const LINE_DATA = [12, 18, 15, 24, 21, 30, 28];
const AREA_DATA = [40, 35, 52, 48, 61, 55, 70];
const BAR_DATA = [8, 14, 11, 19, 25, 17, 22];

export function SparklinePage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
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

          <Stack gap={24}>
            <DemoSection
              id="line-sparkline"
              title="Line Sparkline"
              description="Compact trend line for inline metrics and KPI summaries."
            >
              <Stack orientation="horizontal" gap={24} wrap align="center">
                <Sparkline type="line" data={LINE_DATA} />
                <Sparkline
                  type="line"
                  data={LINE_DATA}
                  width={200}
                  height={44}
                  strokeWidth={2.5}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="area-sparkline"
              title="Area Sparkline"
              description="Filled area trend line highlighting magnitude over time."
            >
              <Stack orientation="horizontal" gap={24} wrap align="center">
                <Sparkline type="area" data={AREA_DATA} color="var(--ui-ok-dot)" />
                <Sparkline
                  type="area"
                  data={AREA_DATA}
                  width={200}
                  height={44}
                  color="var(--ui-brand)"
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="bar-sparkline"
              title="Bar Sparkline"
              description="Discrete column bars for per-interval volume or counts."
            >
              <Stack orientation="horizontal" gap={24} wrap align="center">
                <Sparkline type="bar" data={BAR_DATA} color="var(--ui-warn-dot)" />
                <Sparkline
                  type="bar"
                  data={BAR_DATA}
                  width={200}
                  height={44}
                  color="var(--ui-err-dot)"
                />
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
            { id: "line-sparkline", label: "Line Sparkline" },
            { id: "area-sparkline", label: "Area Sparkline" },
            { id: "bar-sparkline", label: "Bar Sparkline" },
          ]}
        />
      </aside>
    </div>
  );
}
