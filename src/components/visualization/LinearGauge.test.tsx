import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LinearGauge } from "./LinearGauge.js";

describe("LinearGauge", () => {
  it("renders meter with label, ticks, and ranges", () => {
    const { container } = render(
      <LinearGauge
        value={60}
        min={0}
        max={100}
        label="Disk"
        unit="%"
        showTicks
        tickStep={25}
        ranges={[
          { from: 0, to: 50, color: "var(--dx-ok-dot)" },
          { from: 50, to: 100, color: "var(--dx-warn-dot)" },
        ]}
      />,
    );
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "60");
    expect(container.querySelectorAll(".dx-linear-gauge__range").length).toBe(2);
    expect(container.querySelectorAll(".dx-linear-gauge__tick").length).toBe(5);
  });

  it("supports draggable vertical slider keyboard updates", () => {
    const onValueChange = vi.fn();
    render(
      <LinearGauge
        value={40}
        min={0}
        max={100}
        orientation="vertical"
        draggable
        onValueChange={onValueChange}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("aria-orientation", "vertical");
    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenCalledWith(45);
  });

  it("reverses ArrowRight/ArrowLeft in RTL horizontal mode and supports >21 ticks", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <LinearGauge
        value={50}
        min={0}
        max={100}
        orientation="horizontal"
        draggable
        showTicks
        tickStep={4}
        style={{ direction: "rtl" }}
        onValueChange={onValueChange}
      />,
    );
    expect(container.querySelectorAll(".dx-linear-gauge__tick").length).toBe(26);
    const slider = screen.getByRole("slider");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(48);
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(onValueChange).toHaveBeenLastCalledWith(52);
  });
});
