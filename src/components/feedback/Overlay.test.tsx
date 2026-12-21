import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Overlay } from "./Overlay.js";

describe("Overlay", () => {
  it("applies busyIndicatorStyle, named busyIndicatorSize, showBackdrop={false}, zIndex, and live region on scoped overlays", () => {
    const { container } = render(
      <Overlay
        isBusy
        busyIndicatorStyle="danger"
        busyIndicatorSize="lg"
        showBackdrop={false}
        zIndex={120}
        text="Saving…"
      >
        <div>Target content</div>
      </Overlay>,
    );

    const wrapper = container.querySelector(".ui-overlay-container") as HTMLElement;
    expect(wrapper.className).toContain("ui-overlay-container--active");

    const overlay = screen.getByRole("status");
    expect(overlay.getAttribute("aria-live")).toBe("polite");
    expect(overlay.className).toContain("ui-overlay--transparent");
    expect(overlay.style.zIndex).toBe("120");

    // Spinner is hidden from AT when text is present
    const spinner = container.querySelector(".ui-progress-circular") as HTMLElement;
    expect(spinner.className).toContain("ui-tone--danger");
    expect(spinner.style.width).toBe("64px");
    expect(spinner.getAttribute("aria-hidden")).toBe("true");
  });

  it("sets fallback aria-label on spinner when text is omitted and respects visible={false}", () => {
    const { container, rerender } = render(
      <Overlay isBusy>
        <div>Body</div>
      </Overlay>,
    );
    const spinner = container.querySelector(".ui-progress-circular") as HTMLElement;
    expect(spinner.getAttribute("aria-label")).toBe("Busy");

    rerender(
      <Overlay isBusy visible={false}>
        <div>Body</div>
      </Overlay>,
    );
    expect(container.firstChild).toBeNull();
  });

  it("blocks immediately during delay (via animationDelay), skips hold if finished before delay, and saves/restores focus", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(
        <Overlay isBusy={false} delay={300} minimumDuration={500}>
          <button type="button">Action</button>
        </Overlay>,
      );

      const btn = screen.getByRole("button", { name: "Action" });
      btn.focus();
      expect(document.activeElement).toBe(btn);

      rerender(
        <Overlay isBusy={true} delay={300} minimumDuration={500}>
          <button type="button">Action</button>
        </Overlay>,
      );

      // Overlay is mounted immediately with animationDelay to catch clicks & mark content inert
      const overlay = container.querySelector(".ui-overlay") as HTMLElement;
      expect(overlay).not.toBeNull();
      expect(overlay.style.animationDelay).toBe("300ms");
      const content = container.querySelector(".ui-overlay-content") as HTMLElement;
      expect(content.hasAttribute("inert")).toBe(true);
      expect(document.activeElement).not.toBe(btn);

      // Finishing before delay (100ms < 300ms) releases immediately without minimumDuration hold
      act(() => {
        vi.advanceTimersByTime(100);
      });
      rerender(
        <Overlay isBusy={false} delay={300} minimumDuration={500}>
          <button type="button">Action</button>
        </Overlay>,
      );
      expect(container.querySelector(".ui-overlay")).toBeNull();
      expect(document.activeElement).toBe(btn);
    } finally {
      vi.useRealTimers();
    }
  });

  it("cancels minimumDuration hold immediately on explicit closeOnClick", () => {
    vi.useFakeTimers();
    try {
      const onClose = vi.fn();
      const { container, rerender } = render(
        <Overlay isBusy minimumDuration={1000} closeOnClick onClose={onClose} />,
      );

      act(() => {
        vi.advanceTimersByTime(200);
      });
      fireEvent.click(container.querySelector(".ui-overlay") as HTMLElement);
      expect(onClose).toHaveBeenCalledTimes(1);

      rerender(<Overlay isBusy={false} minimumDuration={1000} closeOnClick onClose={onClose} />);
      expect(container.querySelector(".ui-overlay")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("locks body scroll, traps Tab, ignores zIndex, and sets dialog/status semantics on fullScreen", () => {
    const { rerender } = render(<Overlay isBusy fullScreen zIndex={999} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-label")).toBe("Loading");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.style.zIndex).toBe("");
    expect(screen.getByRole("status").getAttribute("aria-live")).toBe("polite");
    expect(document.body.style.overflow).toBe("hidden");

    const tabEvent = new KeyboardEvent("keydown", { key: "Tab", cancelable: true, bubbles: true });
    window.dispatchEvent(tabEvent);
    expect(tabEvent.defaultPrevented).toBe(true);

    rerender(<Overlay isBusy={false} fullScreen />);
    expect(document.body.style.overflow).toBe("");
  });
});
