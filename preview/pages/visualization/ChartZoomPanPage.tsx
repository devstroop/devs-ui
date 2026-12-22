import { useState } from "react";
import { Breadcrumb, Chart, RangeNavigator, Stack, Text } from "../../../src";

const POINT_COUNT = 180;
const CATEGORIES = Array.from({ length: POINT_COUNT }, (_, i) => `D${i + 1}`);
const VALUES = Array.from({ length: POINT_COUNT }, (_, i) =>
  Math.round(120 + Math.sin(i / 7) * 45 + Math.cos(i / 17) * 28 + (i % 19 === 0 ? 55 : 0)),
);
const BASELINE = Array.from({ length: POINT_COUNT }, (_, i) =>
  Math.round(105 + Math.sin(i / 11) * 22),
);

export function ChartZoomPanPage() {
  const [range, setRange] = useState<[number, number]>([30, 120]);
  const slicedCats = CATEGORIES.slice(range[0], range[1] + 1);
  const slicedVals = VALUES.slice(range[0], range[1] + 1);
  const slicedBase = BASELINE.slice(range[0], range[1] + 1);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Zoom & Pan", icon: "zoom_in" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Zoom and Pan
        </Text>
        <Text style={{ color: "var(--dx-ink-muted)" }}>
          Scroll over the chart to zoom in/out, drag while zoomed to pan, or adjust the window below.
        </Text>
      </Stack>

      <div className="dx-preview-stage">
        <Stack gap={16}>
          <Chart
            type="line"
            curve="linear"
            allowZoom
            height={260}
            categories={slicedCats}
            series={[
              { name: "Throughput (req/s)", data: slicedVals },
              { name: "Baseline", data: slicedBase },
            ]}
            xAxis={{ title: `Window: ${range[0] + 1}–${range[1] + 1} of ${POINT_COUNT}` }}
            yAxis={{ title: "req/s" }}
          />
          <RangeNavigator
            values={VALUES}
            series={[
              { name: "Throughput", values: VALUES },
              { name: "Baseline", values: BASELINE },
            ]}
            categories={CATEGORIES}
            range={range}
            compact
            onRangeChange={setRange}
          />
        </Stack>
      </div>
    </Stack>
  );
}
