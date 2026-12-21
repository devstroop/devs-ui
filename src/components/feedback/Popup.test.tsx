import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Popup } from "./Popup.js";

describe("Popup", () => {
  it("supports syncWidth, closeOnEscape={false}, and preventDefault on trigger mousedown", () => {
    const { container } = render(
      <Popup
        syncWidth
        closeOnEscape={false}
        preventDefault
        trigger={<button type="button">Open</button>}
        content={<div>Panel body</div>}
      />,
    );

    const popupRoot = container.querySelector(".ui-popup") as HTMLElement;
    Object.defineProperty(popupRoot, "offsetWidth", { value: 260, configurable: true });

    const triggerWrap = container.querySelector(".ui-popup__trigger") as HTMLElement;
    const mousedown = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    triggerWrap.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.style.width).toBe("260px");

    // closeOnEscape={false} keeps dialog open
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("preserves content state across open/close when lazy={false}", () => {
    function CounterContent() {
      const [count, setCount] = useState(0);
      return (
        <button type="button" onClick={() => setCount((c) => c + 1)}>
          Count: {count}
        </button>
      );
    }

    render(
      <Popup
        lazy={false}
        trigger={<button type="button">Toggle</button>}
        content={<CounterContent />}
      />,
    );

    // Mounted even before first open (hidden)
    expect(document.querySelector(".ui-popup-panel")?.hasAttribute("hidden")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    fireEvent.click(screen.getByRole("button", { name: "Count: 0" }));
    expect(screen.getByRole("button", { name: "Count: 1" })).toBeInTheDocument();

    // Close and re-open: counter state is preserved
    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    expect(screen.getByRole("button", { name: "Count: 1" })).toBeInTheDocument();
  });

  it("respects disableSmartPosition when near bottom edge", () => {
    const { container } = render(
      <Popup
        open
        placement="bottom"
        disableSmartPosition
        trigger={<button type="button">Near Bottom</button>}
        content={<div>Body</div>}
      />,
    );

    const popupRoot = container.querySelector(".ui-popup") as HTMLElement;
    popupRoot.getBoundingClientRect = () =>
      ({
        top: window.innerHeight - 30,
        bottom: window.innerHeight - 10,
        left: 20,
        right: 120,
        width: 100,
        height: 20,
        x: 20,
        y: window.innerHeight - 30,
        toJSON: () => {},
      }) as DOMRect;

    const dialog = screen.getByRole("dialog");
    Object.defineProperty(dialog, "offsetHeight", { value: 200, configurable: true });
    fireEvent(window, new Event("resize"));

    // Should stay below trigger instead of flipping above
    expect(parseFloat(dialog.style.top)).toBeGreaterThan(window.innerHeight - 20);
  });

  it("invokes the latest onOpenChange callback on Escape and outside click", () => {
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();
    const { rerender } = render(
      <Popup
        open
        onOpenChange={firstHandler}
        trigger={<button type="button">Open</button>}
        content={<div>Body</div>}
      />,
    );

    rerender(
      <Popup
        open
        onOpenChange={secondHandler}
        trigger={<button type="button">Open</button>}
        content={<div>Body</div>}
      />,
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledWith(false);
    expect(secondHandler).toHaveBeenCalledTimes(1);

    fireEvent.mouseDown(document.body);
    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledTimes(2);
  });
});
