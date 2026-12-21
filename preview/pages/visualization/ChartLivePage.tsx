import { useEffect, useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Chart,
  SelectBar,
  Stack,
  Text,
} from "../../../src";

interface PointSample {
  label: string;
  cpu: number;
  mem: number;
}

const MAX_POINTS = 24;

function makeInitialSamples(): PointSample[] {
  const out: PointSample[] = [];
  for (let i = MAX_POINTS - 1; i >= 0; i -= 1) {
    out.push({
      label: `-${i}s`,
      cpu: Math.round(35 + Math.sin(i * 0.5) * 18),
      mem: Math.round(58 + Math.cos(i * 0.35) * 10),
    });
  }
  return out;
}

export function ChartLivePage() {
  const [samples, setSamples] = useState<PointSample[]>(makeInitialSamples);
  const [running, setRunning] = useState(true);
  const [intervalMs, setIntervalMs] = useState<"500" | "1000" | "2000">("1000");
  const tickRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      tickRef.current += 1;
      const t = tickRef.current;
      setSamples((prev) => {
        const last = prev[prev.length - 1] ?? { cpu: 40, mem: 60 };
        const nextCpu = Math.max(8, Math.min(96, Math.round(last.cpu + (Math.random() - 0.5) * 18)));
        const nextMem = Math.max(25, Math.min(94, Math.round(last.mem + (Math.random() - 0.48) * 8)));
        return [...prev.slice(-(MAX_POINTS - 1)), { label: `${t}s`, cpu: nextCpu, mem: nextMem }];
      });
    }, Number(intervalMs));
    return () => window.clearInterval(id);
  }, [running, intervalMs]);

  const reset = () => {
    tickRef.current = 0;
    setSamples(makeInitialSamples());
  };

  const latest = samples[samples.length - 1];

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Live Chart", icon: "sensors" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Live Streaming
        </Text>
        <Text style={{ color: "var(--ui-ink-muted)" }}>
          Sliding-window time series updating at a configurable interval with pause/resume and reset controls.
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <Button variant={running ? "outlined" : "filled"} onClick={() => setRunning((r) => !r)}>
          {running ? "Pause" : "Resume"}
        </Button>
        <Button variant="outlined" onClick={reset}>
          Reset
        </Button>
        <SelectBar
          value={intervalMs}
          onChange={(v) => setIntervalMs(v as "500" | "1000" | "2000")}
          options={[
            { value: "500", label: "500ms" },
            { value: "1000", label: "1s" },
            { value: "2000", label: "2s" },
          ]}
        />
        <Text variant="subtitle2" style={{ color: "var(--ui-ink-secondary)" }}>
          CPU: {latest?.cpu ?? 0}% · Memory: {latest?.mem ?? 0}%
        </Text>
      </div>

      <div className="ui-preview-stage">
        <Chart
          type="area"
          curve="smooth"
          animated={false}
          categories={samples.map((s) => s.label)}
          series={[
            { name: "CPU %", data: samples.map((s) => s.cpu) },
            { name: "Memory %", data: samples.map((s) => s.mem) },
          ]}
          yAxis={{ min: 0, max: 100, title: "Utilization (%)", formatValue: (v) => `${Math.round(v)}%` }}
          referenceLines={[{ value: 85, label: "Alert Threshold", color: "var(--ui-err-dot)" }]}
        />
      </div>
    </Stack>
  );
}
