import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tooltip, TooltipProvider, useTooltip } from "./Tooltip.js";

describe("Tooltip", () => {
  it("respects disabled, controlled visible, and closeOnDocumentClick", () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <div>
          <Tooltip text="Help tip" disabled>
            <button type="button">Hover me</button>
          </Tooltip>
          <button type="button">Outside</button>
        </div>,
      );

      const trigger = screen.getByRole("button", { name: "Hover me" });
      fireEvent.mouseEnter(trigger);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

      rerender(
        <div>
          <Tooltip text="Help tip" closeOnDocumentClick>
            <button type="button">Hover me</button>
          </Tooltip>
          <button type="button">Outside</button>
        </div>,
      );

      fireEvent.mouseEnter(trigger);
      expect(screen.getByRole("tooltip")).toHaveTextContent("Help tip");

      // Advance past deferred listener attachment tick
      act(() => {
        vi.advanceTimersByTime(0);
      });

      // Clicking the trigger itself must NOT dismiss when closeOnClick is false
      fireEvent.click(trigger);
      expect(screen.getByRole("tooltip")).toHaveTextContent("Help tip");

      // Clicking outside dismisses the tooltip
      fireEvent.click(screen.getByRole("button", { name: "Outside" }));
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

      rerender(
        <Tooltip text="Controlled tip" visible={true}>
          <button type="button">Hover me</button>
        </Tooltip>,
      );
      expect(screen.getByRole("tooltip")).toHaveTextContent("Controlled tip");
    } finally {
      vi.useRealTimers();
    }
  });

  it("merges tooltip id with existing aria-describedby on the trigger child", () => {
    const { rerender } = render(
      <Tooltip text="Extra hint" visible={false}>
        <button type="button" aria-describedby="field-help">
          Submit
        </button>
      </Tooltip>,
    );

    const btn = screen.getByRole("button", { name: "Submit" });
    expect(btn.getAttribute("aria-describedby")).toBe("field-help");

    rerender(
      <Tooltip text="Extra hint" visible={true}>
        <button type="button" aria-describedby="field-help">
          Submit
        </button>
      </Tooltip>,
    );

    const tip = screen.getByRole("tooltip");
    expect(btn.getAttribute("aria-describedby")).toBe(`field-help ${tip.id}`);
  });

  it("auto-flips top -> bottom when trigger is near the top edge of viewport", () => {
    const { container } = render(
      <Tooltip text="Flipped tip" position="top" visible={true}>
        <button type="button">Near Top</button>
      </Tooltip>,
    );

    const wrap = container.querySelector(".ui-tooltip-wrap") as HTMLElement;
    wrap.getBoundingClientRect = () =>
      ({
        top: 5,
        bottom: 30,
        left: 100,
        right: 180,
        width: 80,
        height: 25,
        x: 100,
        y: 5,
        toJSON: () => {},
      }) as DOMRect;

    const tip = screen.getByRole("tooltip");
    Object.defineProperty(tip, "offsetHeight", { value: 32, configurable: true });
    Object.defineProperty(tip, "offsetWidth", { value: 100, configurable: true });

    fireEvent(window, new Event("resize"));
    expect(screen.getByRole("tooltip").className).toContain("ui-tooltip--bottom");
  });

  it("supports programmatic TooltipProvider and useTooltip with deferred closeOnDocumentClick", () => {
    vi.useFakeTimers();
    try {
      function CanvasDemo() {
        const tooltip = useTooltip();
        return (
          <div>
            <button
              type="button"
              onClick={() =>
                tooltip.open({ clientX: 200, clientY: 150 }, "Point (200, 150)", {
                  position: "right",
                  tone: "info",
                  closeOnDocumentClick: true,
                })
              }
            >
              Open Point Tip
            </button>
            <button type="button" onClick={() => tooltip.close()}>
              Close Tip
            </button>
          </div>
        );
      }

      render(
        <TooltipProvider>
          <CanvasDemo />
        </TooltipProvider>,
      );

      // Opening click must NOT immediately close the tooltip
      fireEvent.click(screen.getByRole("button", { name: "Open Point Tip" }));
      const tip = screen.getByRole("tooltip");
      expect(tip).toHaveTextContent("Point (200, 150)");
      expect(tip.className).toContain("ui-tooltip--info");

      // After the tick, a subsequent document click dismisses it
      act(() => {
        vi.advanceTimersByTime(0);
      });
      fireEvent.click(document.body);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
