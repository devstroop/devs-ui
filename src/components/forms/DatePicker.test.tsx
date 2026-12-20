import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker.js";

describe("DatePicker", () => {
  it("renders native date / datetime-local input by default", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<DatePicker value="2026-12-20" onChange={onChange} />);
    const input = container.querySelector("input")!;
    expect(input.type).toBe("date");

    fireEvent.change(input, { target: { value: "2026-12-25" } });
    expect(onChange).toHaveBeenCalledWith("2026-12-25");

    rerender(<DatePicker value="2026-12-20T10:30" showTime onChange={onChange} />);
    expect(container.querySelector("input")!.type).toBe("datetime-local");
  });

  it("opens calendar popup, navigates months, respects min/max & disabledDates, and selects a day", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        value="2026-12-10"
        calendarPopup
        min="2026-12-05"
        max="2026-12-20"
        disabledDates={["2026-12-15"]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();

    // Below min and explicit disabledDate should be disabled
    expect(screen.getByRole("button", { name: "4" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "15" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "21" })).toBeDisabled();

    // Valid day triggers onChange and closes popup
    fireEvent.click(screen.getByRole("button", { name: "12" }));
    expect(onChange).toHaveBeenCalledWith("2026-12-12");
    expect(screen.queryByRole("dialog", { name: "Choose date" })).not.toBeInTheDocument();

    // Month navigation
    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    const initialMonth = screen.getByRole("dialog").querySelector(".ui-datepicker__month")!.textContent;
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    const nextMonth = screen.getByRole("dialog").querySelector(".ui-datepicker__month")!.textContent;
    expect(nextMonth).not.toBe(initialMonth);
  });
});
