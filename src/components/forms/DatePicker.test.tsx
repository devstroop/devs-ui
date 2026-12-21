import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker.js";
import { DateRangePicker } from "./DateRangePicker.js";
import { TimeSpanPicker } from "./TimeSpanPicker.js";

describe("DatePicker", () => {
  it("opens calendar popup, navigates months, respects min/max & disabledDates, and selects a day", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        value="2026-12-10"
        min="2026-12-05"
        max="2026-12-20"
        disabledDates={["2026-12-15"]}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "4" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "15" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "21" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "12" }));
    expect(onChange).toHaveBeenCalledWith("2026-12-12");
    expect(screen.queryByRole("dialog", { name: "Choose date" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    const initialMonth = screen.getByRole("dialog").querySelector(".ui-datepicker__month")!.textContent;
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    const nextMonth = screen.getByRole("dialog").querySelector(".ui-datepicker__month")!.textContent;
    expect(nextMonth).not.toBe(initialMonth);
  });

  it("supports drill-down navigation (days -> months -> years) and showDays=false year/month selection", () => {
    const onChange = vi.fn();
    render(<DatePicker value="2026-12" showDays={false} inline onChange={onChange} />);

    // Starts in month grid
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));
    expect(onChange).toHaveBeenCalledWith("2026-03");

    // Drill up to year grid
    fireEvent.click(screen.getByRole("button", { name: "2026" }));
    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    expect(screen.getByRole("button", { name: "Jan" })).toBeInTheDocument();
  });

  it("supports timeOnly, 12h/24h time steppers, multiple dates, and allowClear", () => {
    const onTimeChange = vi.fn();
    const { rerender } = render(
      <DatePicker value="14:30" timeOnly hourFormat="12" minutesStep={15} inline onChange={onTimeChange} />,
    );

    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("PM")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Increment minutes" }));
    expect(onTimeChange).toHaveBeenCalledWith("14:45");

    const onMultiChange = vi.fn();
    rerender(
      <DatePicker
        multiple
        value={["2026-12-10"]}
        allowClear
        onChange={onMultiChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onMultiChange).toHaveBeenCalledWith([]);
  });

  it("clamps month along with year at yearRange boundaries", () => {
    const onCurrentDateChange = vi.fn();
    render(
      <DatePicker
        value="2025-01-15"
        yearRange="2025:2026"
        inline
        onChange={vi.fn()}
        onCurrentDateChange={onCurrentDateChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(onCurrentDateChange).toHaveBeenLastCalledWith("2025-01");
    expect(screen.getByRole("button", { name: "January 2025" })).toBeInTheDocument();
  });

  it("preserves navigated month while popup is open even if value updates externally", () => {
    const { rerender } = render(<DatePicker value="2026-12-10" onChange={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("button", { name: "January 2027" })).toBeInTheDocument();

    // External value update while popup is still open should not reset the viewed month
    rerender(<DatePicker value="2026-12-12" onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "January 2027" })).toBeInTheDocument();
  });

  it("treats input as read-only when dateFormat is given without parseInput and does not reset month in multiple mode", () => {
    const { rerender } = render(
      <DatePicker
        value="2026-12-10"
        dateFormat={(iso) => iso.split("-").reverse().join("/")}
        onChange={vi.fn()}
      />,
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input).toHaveAttribute("readonly");
    fireEvent.click(input);
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeInTheDocument();

    // Multiple inline mode should not snap view back to value[0] on selection updates
    rerender(<DatePicker multiple inline value={["2026-12-10"]} onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("button", { name: "January 2027" })).toBeInTheDocument();
    rerender(<DatePicker multiple inline value={["2026-12-10", "2027-01-05"]} onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "January 2027" })).toBeInTheDocument();
  });

  it("emits string[] (not string) from time steppers and month selection in multiple mode", () => {
    const onTimeMulti = vi.fn();
    const { rerender } = render(
      <DatePicker multiple showTime inline value={["2026-12-10T10:00"]} onChange={onTimeMulti} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Increment hours" }));
    expect(onTimeMulti).toHaveBeenCalledWith(["2026-12-10T11:00"]);

    const onMonthMulti = vi.fn();
    rerender(
      <DatePicker multiple showDays={false} inline value={["2026-01"]} onChange={onMonthMulti} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));
    expect(onMonthMulti).toHaveBeenCalledWith(["2026-01", "2026-03"]);
  });

  it("forwards rest attributes onto inline container", () => {
    render(<DatePicker inline value="2026-12-10" onChange={vi.fn()} aria-label="Inline calendar" data-testid="inline-dp" />);
    const container = screen.getByTestId("inline-dp");
    expect(container).toHaveAttribute("aria-label", "Inline calendar");
  });
});

describe("DateRangePicker", () => {
  it("renders a single range input, opens a 2-month popup, selects start then end, and restarts if earlier date clicked", () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        value={{ start: "2026-12-05", end: "2026-12-10" }}
        allowClear
        onChange={onChange}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Date range" }) as HTMLInputElement;
    expect(input.value).toBe("2026-12-05 - 2026-12-10");

    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    const dialog = screen.getByRole("dialog", { name: "Choose date range" });
    expect(dialog.querySelectorAll(".ui-daterange__month-panel")).toHaveLength(2);

    // First click picks start (Dec 12)
    fireEvent.click(dialog.querySelector('button[data-iso="2026-12-12"]')!);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-12", end: "" });

    // Clicking earlier date (Dec 08) restarts pending start
    fireEvent.click(dialog.querySelector('button[data-iso="2026-12-08"]')!);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-08", end: "" });

    // Second click on later date (Dec 18) completes range and closes popup
    fireEvent.click(dialog.querySelector('button[data-iso="2026-12-18"]')!);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-08", end: "2026-12-18" });
    expect(screen.queryByRole("dialog", { name: "Choose date range" })).not.toBeInTheDocument();
  });

  it("supports custom parseInput for typed custom date formats", () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        value={{ start: "2026-12-01", end: "2026-12-05" }}
        dateFormat={(iso) => iso.split("-").reverse().join("/")}
        parseInput={(raw) => {
          const [s, e] = raw.split(" - ").map((part) => part.trim().split("/").reverse().join("-"));
          return s && e ? { start: s, end: e } : null;
        }}
        onChange={onChange}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Date range" }) as HTMLInputElement;
    expect(input.value).toBe("01/12/2026 - 05/12/2026");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "10/12/2026 - 15/12/2026" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith({ start: "2026-12-10", end: "2026-12-15" });
  });

  it("forwards onFocus/onBlur, renders dropdown selects in dropDown mode, and commits partial or reversed typed ranges", () => {
    const onChange = vi.fn();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    render(
      <DateRangePicker
        value={{ start: "2026-12-01", end: "2026-12-05" }}
        navigationMode="dropDown"
        yearRange="2025:2027"
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Date range" });
    fireEvent.focus(input);
    expect(onFocus).toHaveBeenCalledTimes(1);
    // Partial start-only input commits start
    fireEvent.change(input, { target: { value: "2026-12-09" } });
    fireEvent.blur(input);
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-09", end: "" });

    // Reversed range input normalizes start <= end
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "2026-12-20 - 2026-12-10" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-10", end: "2026-12-20" });

    // dropDown navigationMode renders Month and Year selects
    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    expect(screen.getByRole("combobox", { name: "Month" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Year" })).toBeInTheDocument();
  });

  it("clears hover range preview when pointer leaves calendar", () => {
    render(
      <DateRangePicker
        inline
        value={{ start: "", end: "" }}
        initialViewDate="2026-12-01"
        onChange={vi.fn()}
      />,
    );

    const startBtn = document.querySelector('button[data-iso="2026-12-05"]')!;
    const midBtn = document.querySelector('button[data-iso="2026-12-07"]')!;
    const hoverBtn = document.querySelector('button[data-iso="2026-12-10"]')!;
    const monthsEl = document.querySelector(".ui-daterange__months")!;

    fireEvent.click(startBtn);
    fireEvent.mouseEnter(hoverBtn);
    expect(midBtn.className).toContain("ui-datepicker__day--in-range");

    fireEvent.mouseLeave(monthsEl);
    expect(midBtn.className).not.toContain("ui-datepicker__day--in-range");
  });

  it("completes a single-day range when clicking the pending start date again", () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        value={{ start: "", end: "" }}
        initialViewDate="2026-12-01"
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open calendar" }));
    const dialog = screen.getByRole("dialog", { name: "Choose date range" });
    const dayBtn = dialog.querySelector('button[data-iso="2026-12-12"]')!;
    fireEvent.click(dayBtn);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-12", end: "" });
    fireEvent.click(dayBtn);
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-12-12", end: "2026-12-12" });
    expect(screen.queryByRole("dialog", { name: "Choose date range" })).not.toBeInTheDocument();
  });

  it("forwards onClick/onKeyDown and rejects year-month shorthand in default range parser", () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <DateRangePicker
        value={{ start: "2026-12-01", end: "2026-12-05" }}
        onChange={onChange}
        onClick={onClick}
        onKeyDown={onKeyDown}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Date range" }) as HTMLInputElement;
    fireEvent.click(input);
    fireEvent.keyDown(input, { key: "a" });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);

    // Year-month shorthand should not be coerced to day 1; blur reverts display to committed value
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "2026-12" } });
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
    expect(input.value).toBe("2026-12-01 - 2026-12-05");
  });
});

describe("TimeSpanPicker", () => {
  it("formats and parses durations, clamps min/max, and toggles negative sign when allowed", () => {
    const onChange = vi.fn();
    render(
      <TimeSpanPicker
        value={{ hours: 1, minutes: 30, seconds: 0 }}
        min={{ hours: 0, minutes: 0, seconds: 0 }}
        max={{ hours: 12, minutes: 0, seconds: 0 }}
        onChange={onChange}
      />,
    );

    const input = screen.getByRole("textbox", { name: "Time span" }) as HTMLInputElement;
    expect(input.value).toBe("01:30:00");

    // Typing shorthand clamps to max (12h)
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "20h" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith({ hours: 12, minutes: 0, seconds: 0 });

    // Open popup: sign toggle should be hidden because min >= 0
    fireEvent.click(screen.getByRole("button", { name: "Open time span picker" }));
    expect(screen.getByRole("dialog", { name: "Choose time span" })).toBeInTheDocument();
    expect(screen.queryByRole("radiogroup", { name: "Duration sign" })).not.toBeInTheDocument();
  });

  it("shows +/- sign toggle when allowNegative is enabled and supports showConfirmationButton", () => {
    const onChange = vi.fn();
    render(
      <TimeSpanPicker
        value={{ hours: 1, minutes: 0, seconds: 0 }}
        allowNegative
        showConfirmationButton
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open time span picker" }));
    fireEvent.click(screen.getByRole("radio", { name: "-" }));
    // Drafted until OK is clicked
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onChange).toHaveBeenCalledWith({ hours: 1, minutes: 0, seconds: 0, negative: true });
  });

  it("preserves in-progress draft when parent re-renders with a new value reference while open", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TimeSpanPicker
        value={{ hours: 1, minutes: 0, seconds: 0 }}
        showConfirmationButton
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open time span picker" }));
    fireEvent.change(screen.getByRole("spinbutton", { name: "Hours" }), { target: { value: "4" } });

    // Parent re-renders with a fresh object reference while popup is still open
    rerender(
      <TimeSpanPicker
        value={{ hours: 1, minutes: 0, seconds: 0 }}
        showConfirmationButton
        onChange={onChange}
      />,
    );

    expect((screen.getByRole("spinbutton", { name: "Hours" }) as HTMLInputElement).value).toBe("4");
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onChange).toHaveBeenCalledWith({ hours: 4, minutes: 0, seconds: 0 });
  });

  it("forwards onFocus, onBlur, onClick, and onKeyDown callbacks from the text input", () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <TimeSpanPicker
        value={{ hours: 1, minutes: 0, seconds: 0 }}
        onChange={vi.fn()}
        onFocus={onFocus}
        onBlur={onBlur}
        onClick={onClick}
        onKeyDown={onKeyDown}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Time span" });
    fireEvent.focus(input);
    fireEvent.click(input);
    fireEvent.keyDown(input, { key: "a" });
    fireEvent.blur(input);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("parses multi-unit shorthand durations like '1h 30m 15s' and rejects trailing garbage", () => {
    const onChange = vi.fn();
    render(
      <TimeSpanPicker
        value={{ hours: 0, minutes: 0, seconds: 0 }}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Time span" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1h 30m 15s" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith({ hours: 1, minutes: 30, seconds: 15 });

    onChange.mockClear();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1h invalid" } });
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
  });
});
