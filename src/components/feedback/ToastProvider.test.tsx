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
});
