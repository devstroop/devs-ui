import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider, useToast } from "./ToastProvider.js";

describe("ToastProvider & useToast", () => {
  it("throws when useToast is called outside ToastProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function Bad() {
      useToast();
      return null;
    }
    expect(() => render(<Bad />)).toThrow("useToast must be used within a <ToastProvider>");
    spy.mockRestore();
  });

  it("shows severity toasts, enforces maxItems, and supports dismiss & clear", () => {
    function Demo() {
      const toast = useToast();
      return (
        <div>
          <button type="button" onClick={() => toast.success("Saved!", "Success")}>
            Show Success
          </button>
          <button type="button" onClick={() => toast.error("Failed!", "Error")}>
            Show Error
          </button>
          <button type="button" onClick={() => toast.warning("Slow origin")}>
            Show Warning
          </button>
          <button type="button" onClick={() => toast.clear()}>
            Clear All
          </button>
        </div>
      );
    }

    render(
      <ToastProvider duration={0} maxItems={2}>
        <Demo />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show Success" }));
    expect(screen.getByText("Saved!")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show Error" }));
    expect(screen.getByText("Failed!")).toBeInTheDocument();

    // Third toast evicts oldest due to maxItems=2
    fireEvent.click(screen.getByRole("button", { name: "Show Warning" }));
    expect(screen.queryByText("Saved!")).not.toBeInTheDocument();
    expect(screen.getByText("Slow origin")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear All" }));
    expect(screen.queryByText("Slow origin")).not.toBeInTheDocument();
  });

  it("auto-dismisses toasts after configured duration", () => {
    vi.useFakeTimers();
    try {
      function Demo() {
        const toast = useToast();
        return (
          <button type="button" onClick={() => toast.info("Transient notice")}>
            Notify
          </button>
        );
      }

      render(
        <ToastProvider duration={1500}>
          <Demo />
        </ToastProvider>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Notify" }));
      expect(screen.getByText("Transient notice")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1600);
      });
      expect(screen.queryByText("Transient notice")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders countdown progress bar on timed toasts and omits it on persistent toasts", () => {
    function Demo() {
      const toast = useToast();
      return (
        <div>
          <button
            type="button"
            onClick={() => toast.success("Timed", "Done", 3000, { showProgress: true })}
          >
            Timed
          </button>
          <button
            type="button"
            onClick={() => toast.info("Sticky", { duration: 0, showProgress: true })}
          >
            Persistent
          </button>
        </div>
      );
    }

    const { container } = render(
      <ToastProvider duration={0}>
        <Demo />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Timed" }));
    expect(container.querySelectorAll(".dx-notification__progress")).toHaveLength(1);
    expect(
      container.querySelector(".dx-notification__progress")?.className,
    ).toContain("dx-tone--success");

    fireEvent.click(screen.getByRole("button", { name: "Persistent" }));
    expect(container.querySelectorAll(".dx-notification__progress")).toHaveLength(1);
  });

  it("supports interactive toasts (onClick, closeOnClick, payload, keyboard, onClose) and rich overrides", () => {
    vi.useFakeTimers();
    try {
      const onClick = vi.fn();
      const onCloseManual = vi.fn();
      const onCloseTimed = vi.fn();

      function Demo() {
        const toast = useToast();
        return (
          <div>
            <button
              type="button"
              onClick={() =>
                toast.warning(<span data-testid="rich-detail">Click to inspect</span>, {
                  summary: <strong data-testid="rich-summary">Deploy</strong>,
                  payload: { deployId: 42 },
                  onClick,
                  closeOnClick: true,
                  onClose: onCloseManual,
                  variant: "outlined",
                  shade: "dark",
                  className: "custom-toast",
                  closeAriaLabel: "Dismiss deploy",
                })
              }
            >
              Interactive
            </button>
            <button
              type="button"
              onClick={() =>
                toast.info("Auto closing", "Timer", 1000, {
                  payload: "timed",
                  onClose: onCloseTimed,
                })
              }
            >
              TimedClose
            </button>
          </div>
        );
      }

      const { container } = render(
        <ToastProvider duration={0}>
          <Demo />
        </ToastProvider>,
      );

      fireEvent.click(screen.getByRole("button", { name: "Interactive" }));
      expect(screen.getByTestId("rich-summary")).toBeInTheDocument();
      expect(screen.getByTestId("rich-detail")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Dismiss deploy" })).toBeInTheDocument();

      const toastWrapper = container.querySelector(".dx-notification.custom-toast") as HTMLElement;
      expect(toastWrapper).not.toBeNull();
      const interactiveBody = toastWrapper.querySelector(".dx-notification__body") as HTMLElement;
      expect(interactiveBody).not.toBeNull();
      expect(interactiveBody.getAttribute("role")).toBe("button");
      expect(interactiveBody.getAttribute("tabindex")).toBe("0");

      // Close button is a sibling to the interactive body (no nested button inside role="button")
      const closeBtn = screen.getByRole("button", { name: "Dismiss deploy" });
      expect(interactiveBody.contains(closeBtn)).toBe(false);

      const alertEl = toastWrapper.querySelector(".dx-alert");
      expect(alertEl?.className).toContain("dx-variant--outlined");
      expect(alertEl?.className).toContain("dx-shade--dark");

      fireEvent.keyDown(interactiveBody, { key: "Enter" });
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0][0].payload).toEqual({ deployId: 42 });
      expect(onCloseManual).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("rich-detail")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "TimedClose" }));
      act(() => {
        vi.advanceTimersByTime(1100);
      });
      expect(onCloseTimed).toHaveBeenCalledTimes(1);
      expect(onCloseTimed.mock.calls[0][0].payload).toBe("timed");
    } finally {
      vi.useRealTimers();
    }
  });
});
