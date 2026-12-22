import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Chart,
  CheckBox,
  SelectBar,
  Stack,
  Text,
} from "../../../src";

const DAYS = [
  "D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10",
  "D11", "D12", "D13", "D14", "D15", "D16",
];

const STOCK_DATA = {
  AAPL: {
    open: [182, 184, 186, 183, 188, 191, 189, 192, 195, 193, 196, 199, 197, 201, 204, 202],
    close: [184, 187, 183, 188, 191, 189, 193, 195, 193, 196, 199, 197, 202, 204, 201, 207],
    low: [180, 182, 181, 182, 186, 187, 188, 190, 191, 192, 195, 195, 196, 199, 200, 201],
    high: [186, 189, 187, 190, 193, 193, 195, 197, 197, 198, 201, 201, 204, 206, 206, 209],
    volume: [42, 51, 38, 64, 59, 44, 48, 55, 62, 40, 68, 49, 73, 61, 57, 81],
  },
  MSFT: {
    open: [410, 412, 408, 415, 418, 416, 421, 424, 420, 423, 428, 431, 429, 434, 438, 436],
    close: [413, 409, 415, 419, 416, 421, 424, 420, 423, 428, 431, 428, 434, 438, 435, 442],
    low: [407, 406, 407, 413, 414, 414, 419, 418, 418, 421, 426, 426, 428, 432, 433, 434],
    high: [415, 414, 417, 421, 420, 423, 426, 426, 425, 430, 433, 433, 436, 440, 440, 445],
    volume: [28, 34, 31, 40, 26, 33, 39, 42, 30, 37, 46, 35, 51, 44, 38, 56],
  },
};

export function ChartStockPage() {
  const [ticker, setTicker] = useState<"AAPL" | "MSFT">("AAPL");
  const [mode, setMode] = useState<"candlestick" | "ohlc" | "highLow">("candlestick");
  const [showVolume, setShowVolume] = useState(true);
  const data = STOCK_DATA[ticker];

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Stock Chart", icon: "candlestick_chart" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart — Stock Chart
        </Text>
        <Text style={{ color: "var(--dx-ink-muted)" }}>
          Price chart paired with a synchronized trading volume pane via `syncGroup`.
        </Text>
      </Stack>

      <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={ticker}
          onChange={(v) => setTicker(v as "AAPL" | "MSFT")}
          options={[
            { value: "AAPL", label: "AAPL" },
            { value: "MSFT", label: "MSFT" },
          ]}
        />
        <SelectBar
          value={mode}
          onChange={(v) => setMode(v as "candlestick" | "ohlc" | "highLow")}
          options={[
            { value: "candlestick", label: "Candlestick" },
            { value: "ohlc", label: "OHLC" },
            { value: "highLow", label: "High-Low" },
          ]}
        />
        <CheckBox checked={showVolume} onChange={setShowVolume} label="Volume pane" />
      </div>

      <Stack gap={12}>
        <Card>
          <Chart
            type={mode}
            categories={DAYS}
            series={[
              {
                name: ticker,
                data: data.close,
                open: data.open,
                close: data.close,
                low: data.low,
                high: data.high,
              },
            ]}
            height={260}
            syncGroup="stock-demo"
            showLegend={false}
            yAxis={{ title: "Price ($)", formatValue: (v) => `$${Math.round(v)}` }}
            annotations={[{ categoryIndex: 15, value: data.high[15], label: "High" }]}
          />
        </Card>

        {showVolume ? (
          <Card>
            <Chart
              type="column"
              categories={DAYS}
              series={[{ name: "Volume (M)", data: data.volume, color: "var(--dx-series-4)" }]}
              height={130}
              syncGroup="stock-demo"
              showLegend={false}
              yAxis={{ title: "Vol (M)", formatValue: (v) => `${Math.round(v)}M` }}
            />
          </Card>
        ) : null}
      </Stack>
    </Stack>
  );
}
