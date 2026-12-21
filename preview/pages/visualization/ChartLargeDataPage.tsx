import { useMemo, useState } from "react";
import {
  Breadcrumb,
  Chart,
  SelectBar,
  Stack,
  Text,
  type ChartSampling,
} from "../../../src";

function buildDataset(count: number) {
  const categories = new Array<string>(count);
  const values = new Array<number>(count);
  for (let i = 0; i < count; i += 1) {
    categories[i] = `t${i}`;
    const spike = i % 997 === 0 ? 95 : i % 433 === 0 ? -70 : 0;
    values[i] = Math.round(100 + Math.sin(i / 480) * 35 + Math.cos(i / 63) * 18 + spike);
  }
  return { categories, values };
}

export function ChartLargeDataPage() {
  const [pointCount, setPointCount] = useState("20000");
  const [sampling, setSampling] = useState<ChartSampling>("minmax");

  const count = Number(pointCount);
  const dataset = useMemo(() => buildDataset(count), [count]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Large Data", icon: "speed" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Large Data
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          <code>sampling=&quot;minmax&quot;</code> keeps the first, lowest, highest, and last point
          of each pixel bucket so peaks stay visible while SVG node count stays tiny.
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={pointCount}
          onChange={setPointCount}
          options={[
            { value: "5000", label: "5,000 pts" },
            { value: "20000", label: "20,000 pts" },
            { value: "50000", label: "50,000 pts" },
          ]}
        />
        <SelectBar
          value={sampling}
          onChange={(v) => setSampling(v as ChartSampling)}
          options={[
            { value: "minmax", label: "MinMax sampling" },
            { value: "none", label: "Raw (no sampling)" },
          ]}
        />
      </div>

      <div className="ui-preview-stage">
        <Chart
          type="line"
          sampling={sampling}
          allowZoom
          animated={false}
          height={260}
          categories={dataset.categories}
          series={[{ name: "Telemetry", data: dataset.values }]}
          xAxis={{ title: `${count.toLocaleString()} raw points (${sampling})` }}
          yAxis={{ title: "Signal" }}
        />
      </div>
    </Stack>
  );
}
