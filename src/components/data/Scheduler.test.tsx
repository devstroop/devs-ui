import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Scheduler, type SchedulerEvent } from "./Scheduler.js";

const SAMPLE_EVENTS: SchedulerEvent[] = [
  { id: "jan-1", title: "Kickoff", start: new Date(2026, 0, 15, 10, 0) },
  { id: "jun-1", title: "Midyear review", start: new Date(2026, 5, 10, 14, 0) },
  { id: "jun-2", title: "Release", start: new Date(2026, 5, 22, 9, 0) },
];

describe("Scheduler year view", () => {
  it("switches to Year view, renders all 12 months, and navigates across years", () => {
    render(<Scheduler initialDate={new Date(2026, 5, 10)} events={SAMPLE_EVENTS} />);

    const yearButton = screen.getByRole("button", { name: "Year" });
    fireEvent.click(yearButton);

    expect(yearButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "January 2026" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "December 2026" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    expect(screen.getByText("2027")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous year" }));
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  it("drills down into Month view when clicking a month header and calls onSelectDate on day click", () => {
    const onSelectDate = vi.fn();
    render(
      <Scheduler
        defaultView="year"
        initialDate={new Date(2026, 0, 1)}
        events={SAMPLE_EVENTS}
        onSelectDate={onSelectDate}
      />,
    );

    const juneSection = screen.getByRole("region", { name: "June 2026" });
    expect(juneSection).toHaveTextContent("2");

    fireEvent.click(screen.getByRole("button", { name: "June" }));
    expect(screen.getByRole("button", { name: "Month" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("June 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Year" }));
    const janRegion = screen.getByRole("region", { name: "January 2026" });
    const janDay = within(janRegion).getByRole("button", { name: /1 event/i });
    fireEvent.click(janDay);
    expect(onSelectDate).toHaveBeenCalledTimes(1);
    expect(onSelectDate.mock.calls[0][0].getMonth()).toBe(0);
    expect(onSelectDate.mock.calls[0][0].getDate()).toBe(15);
  });
});
