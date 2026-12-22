import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RadialGauge } from "./RadialGauge.js";

describe("RadialGauge", () => {
  it("renders dial with value, unit, and label", () => {
    render(<RadialGauge value={64} unit=" km/h" label="Speed" />);
    expect(screen.getByRole("img", { name: "Radial gauge 64 km/h" })).toBeInTheDocument();
    expect(screen.getByText("Speed")).toBeInTheDocument();
  });

  it("supports custom angles, outer ticks, multiple pointers, and centerContent", () => {
    const { container } = render(
      <RadialGauge
        value={40}
        min={0}
        max={100}
        startAngle={-140}
        endAngle={140}
        showTicks
        tickStep={20}
        tickPosition="outer"
        pointers={[
          { value: 40, color: "var(--dx-brand)", shape: "needle" },
          { value: 75, color: "var(--dx-err-dot)", shape: "line" },
        ]}
        centerContent={<span data-testid="rg-center">40</span>}
      />,
    );
    expect(screen.getByTestId("rg-center")).toHaveTextContent("40");
    expect(container.querySelectorAll("polygon").length).toBe(1);
    expect(container.querySelectorAll("line").length).toBeGreaterThanOrEqual(6);
  });
});
