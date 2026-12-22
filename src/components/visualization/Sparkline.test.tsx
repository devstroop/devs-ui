import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "./Sparkline.js";

describe("Sparkline", () => {
  it("handles empty data cleanly", () => {
    render(<Sparkline data={[]} />);
    expect(screen.getByRole("img", { name: "Sparkline (0 points)" })).toBeInTheDocument();
  });

  it("renders line, area, and bar modes with negative baseline and markers", () => {
    const { container, rerender } = render(
      <Sparkline
        data={[-10, 5, 20, -4, 15]}
        type="bar"
        referenceLine={10}
        bandRange={[0, 12]}
        highlightMinMax
        showLastMarker
      />,
    );
    expect(container.querySelectorAll("rect").length).toBeGreaterThanOrEqual(6);
    expect(container.querySelectorAll("circle").length).toBe(3);

    rerender(<Sparkline data={[2, 8, 5, 12]} type="area" curve="smooth" showTooltip />);
    const svg = screen.getByRole("img", { name: "Sparkline (4 points)" });
    fireEvent.mouseMove(svg, { clientX: 50 });
    expect(svg.querySelectorAll("path").length).toBe(2);
  });
});
