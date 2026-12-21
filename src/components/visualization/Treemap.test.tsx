import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Treemap } from "./Treemap.js";

describe("Treemap", () => {
  const items = [
    { id: "web", label: "Web", value: 120 },
    { id: "api", label: "API", value: 80 },
    { id: "db", label: "DB", value: 40 },
  ];

  it("renders proportional rectangles, hover tooltip, and click callback", () => {
    const onItemClick = vi.fn();
    render(<Treemap items={items} onItemClick={onItemClick} formatValue={(v) => `${v} GB`} />);
    expect(screen.getByRole("img", { name: "Treemap (3 items)" })).toBeInTheDocument();
    const node = screen.getByRole("button", { name: "Web: 120 GB" });
    fireEvent.mouseEnter(node);
    expect(screen.getByRole("tooltip")).toHaveTextContent("120 GB");
    fireEvent.click(node);
    expect(onItemClick).toHaveBeenCalledWith(items[0]);
  });
});
