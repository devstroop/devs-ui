import { useCallback, useMemo, useState } from "react";
import {
  Breadcrumb,
  Chart,
  RangeNavigator,
  SelectBar,
  Stack,
  Text,
  type ChartLoadDataEvent,
  type ChartSeries,
} from "../../../src";

const TOTAL_READINGS = 1_000_000;
const BUCKETS = 60;

/** Deterministic pseudo-store simulating a remote API over 1,000,000 readings. */
function queryReadings(startFrac: number, endFrac: number, bucketCount: number) {
  const startIdx = Math.floor(startFrac * TOTAL_READINGS);
  const endIdx = Math.max(startIdx + bucketCount, Math.floor(endFrac * TOTAL_READINGS));
  const step = Math.max(1, Math.floor((endIdx - startIdx) / bucketCount));

  const categories: string[] = [];
  const lineValues: number[] = [];
  const open: number[] = [];
  const close: number[] = [];
  const low: number[] = [];
  const high: number[] = [];

  for (let b = 0; b < bucketCount; b += 1) {
    const idx = startIdx + b * step;
    const base = 100 + Math.sin(idx / 95000) * 30 + Math.cos(idx / 11000) * 14;
    const delta = Math.sin(idx / 3700) * 6;
    const op = Math.round(base);
    const cl = Math.round(base + delta);
    const lo = Math.round(Math.min(op, cl) - 3 - Math.abs(Math.cos(idx / 1900)) * 5);
    const hi = Math.round(Math.max(op, cl) + 3 + Math.abs(Math.sin(idx / 2300)) * 5);

    categories.push(`${Math.round(idx / 1000)}k`);
    lineValues.push(cl);
    open.push(op);
    close.push(cl);
    low.push(lo);
    high.push(hi);
  }
  return { categories, lineValues, open, close, low, high, startIdx, endIdx, step };
}

const OVERVIEW_NAV = Array.from({ length: 48 }, (_, i) =>
  Math.round(100 + Math.sin((i / 48) * 10) * 30 + Math.cos((i / 48) * 35) * 12),
);

export function ChartLoadOnDemandPage() {
  const [mode, setMode] = useState<"line" | "candlestick">("line");
  const [navRange, setNavRange] = useState<[number, number]>([8, 28]);
  const [loadCount, setLoadCount] = useState(0);

  const handleLoadData = useCallback((_e: ChartLoadDataEvent) => {
    setLoadCount((c) => c + 1);
  }, []);

  const data = useMemo(
    () => queryReadings(navRange[0] / 47, navRange[1] / 47, BUCKETS),
    [navRange],
  );

  const series: ChartSeries[] =
    mode === "candlestick"
      ? [
          {
            name: "Aggregated Price",
            data: data.lineValues,
            open: data.open,
            close: data.close,
            low: data.low,
            high: data.high,
          },
        ]
      : [{ name: "Aggregated Readings", data: data.lineValues }];

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Load on Demand", icon: "cloud_download" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Load on Demand
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Simulates querying {TOTAL_READINGS.toLocaleString()} readings into {BUCKETS} aggregated{" "}
          {mode === "candlestick" ? "candles" : "points"} per window ({loadCount} range loads).
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={mode}
          onChange={(v) => setMode(v as "line" | "candlestick")}
          options={[
            { value: "line", label: "Line" },
            { value: "candlestick", label: "Candlestick" },
          ]}
        />
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Range: {data.startIdx.toLocaleString()}–{data.endIdx.toLocaleString()} (step{" "}
          {data.step.toLocaleString()})
        </Text>
      </div>

      <div className="ui-preview-stage">
        <Stack gap={16}>
          <Chart
            type={mode}
            allowZoom
            height={250}
            categories={data.categories}
            series={series}
            onLoadData={handleLoadData}
            xAxis={{ title: "Reading Index (aggregated bucket)" }}
            yAxis={{ title: mode === "candlestick" ? "Price" : "Value" }}
          />
          <RangeNavigator
            values={OVERVIEW_NAV}
            categories={OVERVIEW_NAV.map((_, i) => `${Math.round((i / 47) * 1000)}k`)}
            range={navRange}
            compact
            onRangeChange={setNavRange}
          />
        </Stack>
      </div>
    </Stack>
  );
}
