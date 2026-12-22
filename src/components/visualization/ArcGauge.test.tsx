import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArcGauge } from "./ArcGauge.js";

describe("ArcGauge", () => {
  it("renders accessible label with value and unit", () => {
    render(<ArcGauge value={72} unit="%" label="CPU" />);
    expect(screen.getByRole("img", { name: "Arc gauge 72%" })).toBeInTheDocument();
    expect(screen.getByText("CPU")).toBeInTheDocument();
  });

  it("clamps value within min/max and applies formatValue", () => {
    render(<ArcGauge value={150} min={0} max={100} formatValue={(v) => `${v} pts`} />);
    expect(screen.getByRole("img", { name: "Arc gauge 100 pts" })).toBeInTheDocument();
  });

  it("renders ticks, custom angles, centerContent, and hover tooltip", () => {
    const { container } = render(
      <ArcGauge
        value={50}
        startAngle={-120}
        endAngle={120}
        showTicks
        tickStep={25}
        showTooltip
        centerContent={<span data-testid="center">OK</span>}
      />,
    );
    expect(screen.getByTestId("center")).toHaveTextContent("OK");
    expect(container.querySelectorAll("line").length).toBeGreaterThanOrEqual(5);
    fireEvent.mouseEnter(container.querySelector(".dx-arc-gauge")!);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });
});
