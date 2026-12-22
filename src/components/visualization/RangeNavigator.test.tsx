import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RangeNavigator } from "./RangeNavigator.js";

describe("RangeNavigator", () => {
  const vals = [10, 20, 15, 30, 25, 40];
  const cats = ["M1", "M2", "M3", "M4", "M5", "M6"];

  it("renders sliders, labels, and invokes onRangeChange", () => {
    const onRangeChange = vi.fn();
    render(
      <RangeNavigator
        values={vals}
        categories={cats}
        range={[1, 4]}
        onRangeChange={onRangeChange}
      />,
    );
    expect(screen.getByText("M2")).toBeInTheDocument();
    expect(screen.getByText("M5")).toBeInTheDocument();

    const startInput = screen.getByLabelText("Range start");
    fireEvent.change(startInput, { target: { value: "2" } });
    expect(onRangeChange).toHaveBeenCalledWith([2, 4]);
  });

  it("supports compact mode, hidden sliders, and multi-series preview", () => {
    const { container } = render(
      <RangeNavigator
        values={vals}
        categories={cats}
        series={[
          { name: "A", values: vals },
          { name: "B", values: [5, 15, 12, 22, 18, 35] },
        ]}
        range={[0, 5]}
        compact
        showSliders={false}
        formatLabel={(c) => `#${c}`}
        onRangeChange={() => {}}
      />,
    );
    expect(container.querySelector(".dx-range-nav--compact")).toBeInTheDocument();
    expect(screen.queryByLabelText("Range start")).not.toBeInTheDocument();
    expect(container.querySelectorAll(".dx-range-nav__line").length).toBe(2);
    expect(screen.getByText("#M1")).toBeInTheDocument();
  });

  it("derives length and preview from series when values is empty", () => {
    const onRangeChange = vi.fn();
    const { container } = render(
      <RangeNavigator
        values={[]}
        series={[{ name: "A", values: vals }]}
        categories={cats}
        range={[1, 4]}
        onRangeChange={onRangeChange}
      />,
    );
    expect(container.querySelectorAll(".dx-range-nav__line").length).toBe(1);
    const startInput = screen.getByLabelText("Range start") as HTMLInputElement;
    expect(startInput).not.toBeDisabled();
    expect(startInput.max).toBe("5");
    fireEvent.change(startInput, { target: { value: "2" } });
    expect(onRangeChange).toHaveBeenCalledWith([2, 4]);
  });
});
