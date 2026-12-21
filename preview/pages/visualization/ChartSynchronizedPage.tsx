import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Chart,
  CheckBox,
  Stack,
  Text,
} from "../../../src";

const CATS = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
const TRAFFIC = [{ name: "Requests / s", data: [120, 95, 70, 140, 310, 480, 520, 490, 540, 410, 290, 180] }];
const LATENCY = [{ name: "p95 Latency (ms)", data: [38, 34, 30, 42, 65, 88, 96, 84, 102, 74, 52, 41] }];
const ERRORS = [{ name: "Error Rate (%)", data: [0.4, 0.2, 0.1, 0.5, 1.2, 1.8, 2.4, 1.6, 2.9, 1.4, 0.8, 0.5] }];

export function ChartSynchronizedPage() {
  const [linked, setLinked] = useState(true);
  const group = linked ? "ops-telemetry" : undefined;

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Synchronized Charts", icon: "sync" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Synchronized Charts
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Hover any chart to move the shared crosshair and tooltip across all charts in the same `syncGroup`.
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <CheckBox checked={linked} onChange={setLinked} label="Link charts via syncGroup" />
      </div>

      <Stack gap={12}>
        <Card>
          <Stack gap={4}>
            <Text variant="subtitle2">Throughput</Text>
            <Chart
              type="area"
              curve="smooth"
              categories={CATS}
              series={TRAFFIC}
              height={180}
              syncGroup={group}
              showLegend={false}
              yAxis={{ title: "req/s" }}
            />
          </Stack>
        </Card>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Card style={{ flex: "1 1 320px" }}>
            <Stack gap={4}>
              <Text variant="subtitle2">p95 Latency</Text>
              <Chart
                type="line"
                curve="smooth"
                categories={CATS}
                series={[{ ...LATENCY[0], color: "var(--ui-series-2)" }]}
                height={180}
                syncGroup={group}
                showLegend={false}
                yAxis={{ title: "ms" }}
              />
            </Stack>
          </Card>

          <Card style={{ flex: "1 1 320px" }}>
            <Stack gap={4}>
              <Text variant="subtitle2">Error Rate</Text>
              <Chart
                type="column"
                categories={CATS}
                series={[{ ...ERRORS[0], color: "var(--ui-series-3)" }]}
                height={180}
                syncGroup={group}
                showLegend={false}
                yAxis={{ title: "%", formatValue: (v) => `${v}%` }}
              />
            </Stack>
          </Card>
        </div>
      </Stack>
    </Stack>
  );
}
