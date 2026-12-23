import { useState } from "react";
import {
  Breadcrumb,
  Chart,
  CheckBox,
  SelectBar,
  Stack,
  Text,
  type ChartCurve,
  type ChartLegendPosition,
  type ChartType,
} from "../../../src";

const CATEGORIES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const SERIES = [
  { name: "Ingress (req/s)", data: [120, 180, 340, 490, 410, 290], sizes: [18, 24, 38, 52, 40, 28] },
  { name: "Egress (req/s)", data: [95, 140, 260, 380, 330, 220], sizes: [12, 18, 26, 40, 30, 20] },
];
const WATERFALL_SERIES = [{ name: "Net Delta", data: [200, 85, -45, 60, -30, 90] }];
const FUNNEL_CATS = ["Visited", "Signed Up", "Activated", "Subscribed", "Expanded"];
const FUNNEL_SERIES = [{ name: "Users", data: [1000, 620, 410, 195, 84] }];
const OHLC_SERIES = [
  {
    name: "Price",
    data: [112, 118, 115, 126, 122, 134],
    open: [108, 112, 120, 116, 128, 123],
    close: [112, 118, 114, 126, 121, 134],
    low: [104, 109, 110, 112, 118, 120],
    high: [116, 124, 123, 130, 131, 138],
    q1: [107, 112, 113, 116, 121, 124],
    median: [110, 116, 116, 122, 124, 130],
    q3: [114, 120, 120, 127, 128, 134],
    target: [120, 125, 120, 130, 125, 132],
  },
];

export function ChartPage() {
  const [chartType, setChartType] = useState<ChartType>("line");
  const [curve, setCurve] = useState<ChartCurve>("smooth");
  const [legendPosition, setLegendPosition] = useState<ChartLegendPosition>("bottom");
  const [showDataLabels, setShowDataLabels] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [allowZoom, setAllowZoom] = useState(true);
  const [showRefLine, setShowRefLine] = useState(true);
  const [showRefBand, setShowRefBand] = useState(false);
  const [showTrendLine, setShowTrendLine] = useState(false);
  const [showMovingAvg, setShowMovingAvg] = useState(false);
  const [showMeanLine, setShowMeanLine] = useState(false);
  const [showMedianLine, setShowMedianLine] = useState(false);
  const [showModeLine, setShowModeLine] = useState(false);
  const [logScale, setLogScale] = useState(false);
  const [invertedAxis, setInvertedAxis] = useState(false);
  const [semiCircle, setSemiCircle] = useState(false);
  const [showDataTable, setShowDataTable] = useState(false);

  const isRadial = chartType === "pie" || chartType === "donut";
  const isFunnelLike = chartType === "funnel" || chartType === "pyramid";
  const isCartesianOverlayEligible =
    !isRadial &&
    !isFunnelLike &&
    chartType !== "horizontalBar" &&
    chartType !== "horizontalStackedBar" &&
    chartType !== "waterfall" &&
    chartType !== "fullStackedBar" &&
    chartType !== "fullStackedArea";
  const activeCategories = isFunnelLike ? FUNNEL_CATS : CATEGORIES;
  const isOhlcLike =
    chartType === "candlestick" ||
    chartType === "ohlc" ||
    chartType === "boxPlot" ||
    chartType === "rangeArea" ||
    chartType === "rangeColumn" ||
    chartType === "rangeBar" ||
    chartType === "bullet";
  const activeSeries =
    chartType === "waterfall" || chartType === "horizontalWaterfall"
      ? WATERFALL_SERIES
      : isOhlcLike
        ? OHLC_SERIES
        : isFunnelLike
          ? FUNNEL_SERIES
          : SERIES;

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Chart", icon: "bar_chart" },
          ]}
        />
        <Text as="h1" variant="h2">
          Chart
        </Text>
      </Stack>

      <Stack gap={12}>
        <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 8 }}>
          <SelectBar
            size="sm"
            value={chartType}
            onChange={(v) => setChartType(v as ChartType)}
            options={[
              { value: "line", label: "Line" },
              { value: "area", label: "Area" },
              { value: "column", label: "Column" },
              { value: "horizontalBar", label: "Horiz. Bar" },
              { value: "horizontalStackedBar", label: "Horiz. Stacked" },
              { value: "stackedBar", label: "Stacked" },
              { value: "fullStackedBar", label: "100% Bar" },
              { value: "fullStackedArea", label: "100% Area" },
            ]}
          />
          <SelectBar
            size="sm"
            value={chartType}
            onChange={(v) => setChartType(v as ChartType)}
            options={[
              { value: "scatter", label: "Scatter" },
              { value: "scatterLine", label: "Scatter Line" },
              { value: "bubble", label: "Bubble" },
              { value: "stackedLine", label: "Stacked Line" },
              { value: "fullStackedLine", label: "100% Line" },
              { value: "waterfall", label: "Waterfall" },
              { value: "horizontalWaterfall", label: "H. Waterfall" },
            ]}
          />
          <SelectBar
            size="sm"
            value={chartType}
            onChange={(v) => setChartType(v as ChartType)}
            options={[
              { value: "rangeArea", label: "Range Area" },
              { value: "rangeColumn", label: "Range Col" },
              { value: "rangeBar", label: "Range Bar" },
              { value: "bullet", label: "Bullet" },
              { value: "candlestick", label: "Candle" },
              { value: "ohlc", label: "OHLC" },
              { value: "boxPlot", label: "BoxPlot" },
            ]}
          />
          <SelectBar
            size="sm"
            value={chartType}
            onChange={(v) => setChartType(v as ChartType)}
            options={[
              { value: "funnel", label: "Funnel" },
              { value: "pyramid", label: "Pyramid" },
              { value: "pie", label: "Pie" },
              { value: "donut", label: "Donut" },
            ]}
          />
        </div>

        <div className="dx-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
          <SelectBar
            value={curve}
            onChange={(v) => setCurve(v as ChartCurve)}
            options={[
              { value: "linear", label: "Linear" },
              { value: "smooth", label: "Smooth" },
              { value: "step", label: "Step" },
            ]}
          />
          <SelectBar
            value={legendPosition}
            onChange={(v) => setLegendPosition(v as ChartLegendPosition)}
            options={[
              { value: "top", label: "Legend Top" },
              { value: "bottom", label: "Bottom" },
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
            ]}
          />
          <CheckBox checked={showDataLabels} onChange={setShowDataLabels} label="Data labels" />
          <CheckBox checked={showGrid} onChange={setShowGrid} label="Grid" />
          <CheckBox checked={allowZoom} onChange={setAllowZoom} label="Zoom / Pan" />
          <CheckBox checked={showRefLine} onChange={setShowRefLine} label="Reference line" />
          <CheckBox checked={showRefBand} onChange={setShowRefBand} label="Ref band" />
          <CheckBox checked={showTrendLine} onChange={setShowTrendLine} label="Trend line" />
          <CheckBox checked={showMovingAvg} onChange={setShowMovingAvg} label="Moving avg" />
          <CheckBox checked={showMeanLine} onChange={setShowMeanLine} label="Mean line" />
          <CheckBox checked={showMedianLine} onChange={setShowMedianLine} label="Median line" />
          <CheckBox checked={showModeLine} onChange={setShowModeLine} label="Mode line" />
          <CheckBox checked={logScale} onChange={setLogScale} label="Log axis" />
          <CheckBox checked={invertedAxis} onChange={setInvertedAxis} label="Inverted axis" />
          <CheckBox checked={showDataTable} onChange={setShowDataTable} label="Data table" />
          {isRadial ? (
            <CheckBox checked={semiCircle} onChange={setSemiCircle} label="Semi-circle" />
          ) : null}
        </div>

        <div className="dx-preview-stage">
          <Chart
            type={chartType}
            curve={curve}
            categories={activeCategories}
            series={activeSeries}
            legendPosition={legendPosition}
            showDataLabels={showDataLabels}
            showGrid={showGrid}
            allowZoom={allowZoom}
            showDataTable={showDataTable}
            semiCircle={semiCircle}
            padAngle={isRadial ? 2 : 0}
            centerLabel={chartType === "donut" ? "Total" : undefined}
            xAxis={{ title: isFunnelLike ? undefined : "Month" }}
            yAxis={{
              title: isFunnelLike ? undefined : "Throughput",
              scale: logScale ? "log" : "linear",
              inverted: invertedAxis,
            }}
            referenceLines={
              showRefLine && !isRadial && !isFunnelLike && chartType !== "fullStackedBar" && chartType !== "fullStackedArea"
                ? [{ value: 350, label: "SLA Target", color: "var(--dx-warn-dot)" }]
                : undefined
            }
            referenceBands={
              showRefBand && isCartesianOverlayEligible
                ? [{ from: 250, to: 380, label: "Target Band", color: "var(--dx-info-dot)" }]
                : undefined
            }
            showTrendLine={showTrendLine && isCartesianOverlayEligible}
            movingAverageWindow={showMovingAvg && isCartesianOverlayEligible ? 3 : undefined}
            showMeanLine={showMeanLine && isCartesianOverlayEligible}
            showMedianLine={showMedianLine && isCartesianOverlayEligible}
            showModeLine={showModeLine && isCartesianOverlayEligible}
          />
        </div>
      </Stack>
    </Stack>
  );
}
