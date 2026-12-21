import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Chart,
  CheckBox,
  Stack,
  Text,
} from "../../../src";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SIGNUPS = [1120, 1185, 1210, 1260, 1690, 1340, 1390, 1455, 1080, 1540, 1610, 1745];

export function ChartAiInsightsPage() {
  const [showAnomalies, setShowAnomalies] = useState(true);
  const [showTrend, setShowTrend] = useState(true);
  const [showBand, setShowBand] = useState(true);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "AI Insights", icon: "auto_awesome" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — AI Insights Pattern
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Combines trend regression, expected baseline band, and anomaly annotations with concise takeaway cards.
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <CheckBox checked={showAnomalies} onChange={setShowAnomalies} label="Highlight anomalies" />
        <CheckBox checked={showTrend} onChange={setShowTrend} label="Trend line" />
        <CheckBox checked={showBand} onChange={setShowBand} label="Expected band" />
      </div>

      <Card>
        <Chart
          type="line"
          curve="smooth"
          categories={MONTHS}
          series={[{ name: "Monthly Signups", data: SIGNUPS }]}
          height={280}
          showTrendLine={showTrend}
          showMeanLine
          yAxis={{ title: "Signups" }}
          referenceBands={
            showBand
              ? [{ from: 1180, to: 1580, label: "Expected Range", color: "var(--ui-info-dot)" }]
              : undefined
          }
          annotations={
            showAnomalies
              ? [
                  { categoryIndex: 4, value: 1690, label: "Spike +28%", color: "var(--ui-ok-dot)" },
                  { categoryIndex: 8, value: 1080, label: "Dip -19%", color: "var(--ui-err-dot)" },
                  { categoryIndex: 11, value: 1745, label: "Peak", color: "var(--ui-series-2)" },
                ]
              : undefined
          }
        />
      </Card>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Card style={{ flex: "1 1 220px" }}>
          <Stack gap={4}>
            <Text variant="subtitle2" style={{ color: "var(--ui-ok-dot)" }}>
              Growth Trajectory
            </Text>
            <Text style={{ color: "var(--ui-ink-secondary)" }}>
              Signups trended upward across the year, rising from 1,120 in Jan to a high of 1,745 in Dec (+55.8%).
            </Text>
          </Stack>
        </Card>
        <Card style={{ flex: "1 1 220px" }}>
          <Stack gap={4}>
            <Text variant="subtitle2" style={{ color: "var(--ui-warn-dot)" }}>
              2 Detected Anomalies
            </Text>
            <Text style={{ color: "var(--ui-ink-secondary)" }}>
              May spiked to 1,690 above the expected band; September dipped to 1,080 before rebounding in Q4.
            </Text>
          </Stack>
        </Card>
        <Card style={{ flex: "1 1 220px" }}>
          <Stack gap={4}>
            <Text variant="subtitle2" style={{ color: "var(--ui-info-dot)" }}>
              Baseline Stability
            </Text>
            <Text style={{ color: "var(--ui-ink-secondary)" }}>
              10 of 12 months stayed near or inside the expected 1,180–1,580 band.
            </Text>
          </Stack>
        </Card>
      </div>
    </Stack>
  );
}
