import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Chart } from "./Chart.js";

const CATS = ["Jan", "Feb", "Mar", "Apr"];
const SERIES = [
  { name: "Revenue", data: [100, 140, 120, 180] },
  { name: "Cost", data: [60, 80, 75, 95] },
];

describe("Chart", () => {
  it("renders all supported chart types including horizontalStackedBar and pyramid", () => {
    const types = [
      "line",
      "area",
      "bar",
      "column",
      "horizontalBar",
      "horizontalStackedBar",
      "horizontalFullStackedBar",
      "stackedBar",
      "fullStackedBar",
      "stackedArea",
      "fullStackedArea",
      "scatter",
      "bubble",
      "stackedLine",
      "fullStackedLine",
      "scatterLine",
      "waterfall",
      "horizontalWaterfall",
      "rangeArea",
      "rangeStepArea",
      "rangeColumn",
      "rangeBar",
      "histogram",
      "pareto",
      "highLow",
      "bullet",
      "candlestick",
      "ohlc",
      "boxPlot",
      "funnel",
      "pyramid",
      "pie",
      "donut",
    ] as const;

    const { rerender } = render(<Chart categories={CATS} series={SERIES} type="line" />);
    for (const type of types) {
      rerender(<Chart categories={CATS} series={SERIES} type={type} />);
      expect(screen.getByRole("img", { name: `Chart (${type})` })).toBeInTheDocument();
    }
  });

  it("toggles series visibility when clicking legend items", () => {
    const onLegendClick = vi.fn();
    render(
      <Chart
        categories={CATS}
        series={SERIES}
        onLegendClick={onLegendClick}
        legendPosition="top"
      />,
    );
    const btn = screen.getByRole("button", { name: "Revenue" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(onLegendClick).toHaveBeenCalledWith(0, SERIES[0], false);
  });

  it("renders axis titles, reference lines, and data labels", () => {
    const { container } = render(
      <Chart
        categories={CATS}
        series={SERIES}
        type="column"
        showDataLabels
        xAxis={{ title: "Month", labelRotation: -30 }}
        yAxis={{ title: "USD", min: 0, max: 200, step: 50, formatValue: (v) => `$${v}` }}
        referenceLines={[{ value: 150, label: "Target" }]}
      />,
    );
    expect(container.textContent).toContain("Month");
    expect(container.textContent).toContain("USD");
    expect(container.textContent).toContain("Target");
    expect(container.textContent).toContain("$100");
  });

  it("supports custom renderTooltip and zoom controls", () => {
    render(
      <Chart
        categories={CATS}
        series={SERIES}
        allowZoom
        renderTooltip={(info) => <div data-testid="custom-tip">{info.category}</div>}
      />,
    );
    const zoomIn = screen.getByRole("button", { name: "Zoom in" });
    const reset = screen.getByRole("button", { name: "Reset" });
    expect(reset).toBeDisabled();
    fireEvent.click(zoomIn);
    expect(reset).not.toBeDisabled();
    fireEvent.click(reset);
    expect(reset).toBeDisabled();
  });

  it("renders semi-circle donut with centerLabel", () => {
    const { container } = render(
      <Chart
        categories={CATS}
        series={[{ name: "Share", data: [40, 30, 20, 10] }]}
        type="donut"
        semiCircle
        padAngle={2}
        centerLabel="100%"
      />,
    );
    expect(container.textContent).toContain("100%");
  });

  it("renders visible data table when showDataTable is true", () => {
    const { container } = render(
      <Chart categories={CATS} series={SERIES} showDataTable />,
    );
    expect(container.querySelector(".dx-chart__table")).toBeInTheDocument();
  });

  it("invokes onSeriesClick when clicking a bar", () => {
    const onSeriesClick = vi.fn();
    const { container } = render(
      <Chart categories={CATS} series={SERIES} type="bar" onSeriesClick={onSeriesClick} />,
    );
    const firstBar = container.querySelector(".dx-chart__bar");
    expect(firstBar).toBeInTheDocument();
    fireEvent.click(firstBar!);
    expect(onSeriesClick).toHaveBeenCalledTimes(1);
    expect(onSeriesClick.mock.calls[0][0]).toMatchObject({
      seriesName: "Revenue",
      category: "Jan",
      value: 100,
    });
  });

  it("renders waterfall connectors between steps", () => {
    const { container } = render(
      <Chart
        categories={CATS}
        series={[{ name: "Delta", data: [100, -40, 60, -20] }]}
        type="waterfall"
      />,
    );
    expect(container.querySelectorAll(".dx-chart__waterfall-connector")).toHaveLength(3);
  });

  it("renders reference bands and analytics overlays (trend, moving avg, mean, median)", () => {
    const { container } = render(
      <Chart
        categories={CATS}
        series={SERIES}
        type="line"
        referenceBands={[{ from: 80, to: 140, label: "Nominal" }]}
        showTrendLine
        movingAverageWindow={2}
        showMeanLine
        showMedianLine
        showModeLine
      />,
    );
    expect(container.querySelector(".dx-chart__ref-band")).toBeInTheDocument();
    expect(container.textContent).toContain("Nominal");
    expect(container.querySelector(".dx-chart__trend-line")).toBeInTheDocument();
    expect(container.querySelector(".dx-chart__moving-avg")).toBeInTheDocument();
    expect(container.querySelector(".dx-chart__mean-line")).toBeInTheDocument();
    expect(container.querySelector(".dx-chart__median-line")).toBeInTheDocument();
    expect(container.querySelector(".dx-chart__mode-line")).toBeInTheDocument();
  });

  it("supports logarithmic and inverted value axes", () => {
    const { container } = render(
      <Chart
        categories={CATS}
        series={[{ name: "Scale", data: [1, 10, 100, 1000] }]}
        type="line"
        yAxis={{ scale: "log", inverted: true, title: "Log Values" }}
      />,
    );
    expect(container.textContent).toContain("Log Values");
    expect(container.textContent).toContain("1000");
    expect(container.querySelector(".dx-chart__line")).toBeInTheDocument();
  });

  it("downsamples large datasets with sampling='minmax' and invokes onLoadData", () => {
    const count = 4000;
    const cats = Array.from({ length: count }, (_, i) => `t${i}`);
    const vals = Array.from({ length: count }, (_, i) => Math.sin(i / 40) * 50);
    const onLoadData = vi.fn();

    const { container } = render(
      <Chart
        categories={cats}
        series={[{ name: "Wave", data: vals }]}
        type="line"
        sampling="minmax"
        allowZoom
        onLoadData={onLoadData}
      />,
    );
    const group = container.querySelector("g[data-raw-points='4000']");
    expect(group).toBeInTheDocument();
    const drawn = Number(group?.getAttribute("data-drawn-points") ?? "0");
    expect(drawn).toBeGreaterThan(0);
    expect(drawn).toBeLessThan(1500);
    expect(container.querySelectorAll(".dx-chart__point")).toHaveLength(0);
    expect(onLoadData).toHaveBeenCalledWith(expect.objectContaining({ start: 0, end: count - 1 }));
  });

  it("renders secondary Y-axis (yAxis2), axis crossing lines, and annotations", () => {
    const { container } = render(
      <Chart
        categories={CATS}
        series={[
          { name: "Revenue", data: [100, 140, 120, 180] },
          { name: "Margin %", data: [12, 18, 15, 22], yAxisIndex: 1 },
        ]}
        type="column"
        xAxis={{ crossing: 1 }}
        yAxis={{ title: "USD", crossing: 50 }}
        yAxis2={{ title: "Margin", min: 0, max: 30, formatValue: (v) => `${v}%` }}
        annotations={[{ categoryIndex: 3, value: 180, label: "Peak" }]}
      />,
    );
    expect(container.querySelectorAll(".dx-chart__y2-tick").length).toBeGreaterThanOrEqual(2);
    expect(container.textContent).toContain("Margin");
    expect(container.textContent).toContain("30%");
    expect(container.querySelectorAll(".dx-chart__axis-crossing")).toHaveLength(2);
    expect(container.querySelector(".dx-chart__annotation")).toBeInTheDocument();
    expect(container.textContent).toContain("Peak");
  });

  it("renders histogram, pareto, highLow, horizontalFullStackedBar, and rangeStepArea markup", () => {
    const { container, rerender } = render(
      <Chart
        categories={["0-10", "10-20", "20-30", "30-40"]}
        series={[{ name: "Freq", data: [5, 18, 12, 4] }]}
        type="histogram"
      />,
    );
    expect(container.querySelectorAll(".dx-chart__histogram-bin")).toHaveLength(4);

    rerender(
      <Chart
        categories={CATS}
        series={[{ name: "Defects", data: [12, 45, 8, 25] }]}
        type="pareto"
      />,
    );
    expect(container.querySelectorAll(".dx-chart__pareto-bar")).toHaveLength(4);
    expect(container.querySelector(".dx-chart__pareto-line")).toBeInTheDocument();

    rerender(
      <Chart
        categories={CATS}
        series={[{ name: "Temp", data: [15, 18, 22, 19], low: [10, 12, 15, 13], high: [22, 25, 30, 24] }]}
        type="highLow"
      />,
    );
    expect(container.querySelectorAll(".dx-chart__high-low")).toHaveLength(4);

    rerender(
      <Chart
        categories={CATS}
        series={SERIES}
        type="horizontalFullStackedBar"
      />,
    );
    expect(container.querySelectorAll(".dx-chart__bar").length).toBeGreaterThanOrEqual(8);

    rerender(
      <Chart
        categories={CATS}
        series={[{ name: "Band", data: [10, 20, 15, 25], low: [5, 10, 8, 12], high: [15, 28, 22, 32] }]}
        type="rangeStepArea"
      />,
    );
    expect(container.querySelector(".dx-chart__range-step-area")).toBeInTheDocument();
  });

  it("uses group role and focusable slice buttons only when onSeriesClick is provided", () => {
    const onSeriesClick = vi.fn();
    const pieSeries = [{ name: "Share", data: [60, 40] }];
    const { rerender } = render(
      <Chart categories={["A", "B"]} series={pieSeries} type="pie" />,
    );

    expect(screen.getByRole("img", { name: "Chart (pie)" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "A: 60" })).toBeNull();

    rerender(
      <Chart
        categories={["A", "B"]}
        series={pieSeries}
        type="pie"
        onSeriesClick={onSeriesClick}
      />,
    );

    expect(screen.getByRole("group", { name: "Chart (pie)" })).toBeInTheDocument();
    const sliceBtn = screen.getByRole("button", { name: "A: 60" });
    expect(sliceBtn).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(sliceBtn, { key: "Enter" });
    expect(onSeriesClick).toHaveBeenCalledTimes(1);
    expect(onSeriesClick.mock.calls[0][0]).toMatchObject({ category: "A", value: 60 });
  });
});
