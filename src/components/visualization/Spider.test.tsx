import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spider } from "./Spider.js";

const AXES = ["Speed", "Reliability", "Security", "Scale", "UX"];
const SERIES = [
  { name: "Current", values: [80, 70, 90, 65, 85] },
  { name: "Target", values: [90, 95, 95, 85, 90] },
];

describe("Spider", () => {
  it("renders radar chart with toggleable legend buttons", () => {
    render(<Spider axes={AXES} series={SERIES} />);
    expect(screen.getByRole("img", { name: "Spider radar chart" })).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: "Current" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  it("supports circle gridShape and polar mode", () => {
    const { container } = render(
      <Spider
        axes={AXES}
        series={SERIES}
        gridShape="circle"
        mode="polar"
        legendPosition="right"
      />,
    );
    expect(screen.getByRole("img", { name: "Polar column chart" })).toBeInTheDocument();
    expect(container.querySelectorAll("circle").length).toBeGreaterThanOrEqual(4);
    expect(container.querySelectorAll("path").length).toBe(10);
  });
});
