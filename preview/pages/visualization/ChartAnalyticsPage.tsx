import { useState } from "react";
import {
  Breadcrumb,
  Chart,
  CheckBox,
  Slider,
  Stack,
  Text,
} from "../../../src";

const CATEGORIES = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"];
const SERIES = [
  { name: "Latency (ms)", data: [42, 48, 42, 55, 63, 42, 58, 66, 71, 68] },
];

export function ChartAnalyticsPage() {
  const [showTrendLine, setShowTrendLine] = useState(true);
  const [showMovingAvg, setShowMovingAvg] = useState(true);
  const [windowSize, setWindowSize] = useState(3);
  const [showMeanLine, setShowMeanLine] = useState(true);
  const [showMedianLine, setShowMedianLine] = useState(false);
  const [showModeLine, setShowModeLine] = useState(false);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Chart Analytics", icon: "trending_up" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Analytics Overlays
        </Text>
      </Stack>

      <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <CheckBox checked={showTrendLine} onChange={setShowTrendLine} label="Trend line" />
        <CheckBox checked={showMovingAvg} onChange={setShowMovingAvg} label="Moving avg" />
        <CheckBox checked={showMeanLine} onChange={setShowMeanLine} label="Mean" />
        <CheckBox checked={showMedianLine} onChange={setShowMedianLine} label="Median" />
        <CheckBox checked={showModeLine} onChange={setShowModeLine} label="Mode" />
        <div style={{ width: 140 }}>
          <Slider
            value={windowSize}
            min={2}
            max={6}
            onChange={setWindowSize}
            aria-label="Moving average window"
          />
        </div>
      </div>

      <div className="dx-preview-stage">
        <Chart
          type="line"
          curve="smooth"
          categories={CATEGORIES}
          series={SERIES}
          showTrendLine={showTrendLine}
          movingAverageWindow={showMovingAvg ? windowSize : undefined}
          showMeanLine={showMeanLine}
          showMedianLine={showMedianLine}
          showModeLine={showModeLine}
          xAxis={{ title: "Week" }}
          yAxis={{ title: "p95 (ms)" }}
        />
      </div>
    </Stack>
  );
}
