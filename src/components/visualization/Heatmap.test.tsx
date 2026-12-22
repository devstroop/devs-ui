import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Heatmap } from "./Heatmap.js";

describe("Heatmap", () => {
  const xLabels = ["00:00", "06:00", "12:00"];
  const yLabels = ["Mon", "Tue"];
  const data = [
    [10, 40, 80],
    [25, 60, 95],
  ];

  it("renders grid cells, values, tooltip on hover, and handles clicks", () => {
    const onCellClick = vi.fn();
    render(
      <Heatmap
        xLabels={xLabels}
        yLabels={yLabels}
        data={data}
        showValues
        onCellClick={onCellClick}
      />,
    );
    expect(screen.getByRole("img", { name: "Heatmap (2 by 3)" })).toBeInTheDocument();
    const cell = screen.getByRole("button", { name: "Mon, 06:00: 40" });
    fireEvent.mouseEnter(cell);
    expect(screen.getByRole("tooltip")).toHaveTextContent("40");
    fireEvent.click(cell);
    expect(onCellClick).toHaveBeenCalledWith({
      rowIndex: 0,
      colIndex: 1,
      yLabel: "Mon",
      xLabel: "06:00",
      value: 40,
    });
  });
});
