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

  it("supports Agenda view, allDay strip in Day view, +N more popover, loadData, and localized header props", () => {
    const loadData = vi.fn();
    const onMoreSelect = vi.fn();
    const dayEvents: SchedulerEvent[] = [
      { id: "a1", title: "All Day Banner", start: new Date(2026, 5, 10, 0, 0), allDay: true },
      { id: "t1", title: "Standup", start: new Date(2026, 5, 10, 9, 0), end: new Date(2026, 5, 10, 10, 0) },
      { id: "t2", title: "Design Review", start: new Date(2026, 5, 10, 11, 0) },
      { id: "t3", title: "Deploy", start: new Date(2026, 5, 10, 14, 0) },
    ];

    render(
      <Scheduler
        initialDate={new Date(2026, 5, 10)}
        events={dayEvents}
        maxEventsPerCell={2}
        todayText="Jump Today"
        loadData={loadData}
        onMoreSelect={onMoreSelect}
      />,
    );

    expect(loadData).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Jump Today" })).toBeInTheDocument();

    // Overflow +2 more button in month view
    const moreBtn = screen.getByRole("button", { name: "+2 more" });
    fireEvent.click(moreBtn);
    expect(onMoreSelect).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Switch to Day view and verify all-day strip
    fireEvent.click(screen.getByRole("button", { name: "Day" }));
    expect(screen.getByText("All day")).toBeInTheDocument();
    expect(screen.getByText("All Day Banner")).toBeInTheDocument();

    // Switch to Agenda view
    fireEvent.click(screen.getByRole("button", { name: "Agenda" }));
    expect(screen.getByRole("list", { name: "Agenda" })).toBeInTheDocument();
    expect(screen.getByText("Design Review")).toBeInTheDocument();
  });

  it("supports multiDay view and timeline resource view", () => {
    const resources = [
      { id: "edge", label: "Edge Fleet" },
      { id: "sec", label: "Security Ops" },
    ];
    const events: SchedulerEvent[] = [
      {
        id: "r1",
        title: "Cert Rotation",
        start: new Date(2026, 5, 10, 10, 0),
        end: new Date(2026, 5, 10, 11, 0),
        resourceId: "sec",
      },
    ];

    render(
      <Scheduler
        initialDate={new Date(2026, 5, 10)}
        events={events}
        resources={resources}
        multiDayCount={3}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "3-Day" }));
    expect(screen.getByRole("button", { name: "3-Day" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Timeline" }));
    expect(screen.getByRole("button", { name: "Timeline" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Edge Fleet")).toBeInTheDocument();
    expect(screen.getByText("Security Ops")).toBeInTheDocument();
    expect(screen.getByText("Cert Rotation")).toBeInTheDocument();
  });

  it("renders accessible timeline slot buttons only when a slot handler is provided", () => {
    const onSlotSelect = vi.fn();
    const resources = [{ id: "edge", label: "Edge Fleet" }];
    const { rerender, container } = render(
      <Scheduler
        defaultView="timeline"
        initialDate={new Date(2026, 5, 10)}
        events={[]}
        resources={resources}
      />,
    );

    expect(container.querySelectorAll(".dx-scheduler__slot-trigger")).toHaveLength(0);

    rerender(
      <Scheduler
        defaultView="timeline"
        initialDate={new Date(2026, 5, 10)}
        events={[]}
        resources={resources}
        onSlotSelect={onSlotSelect}
      />,
    );

    const slotButtons = container.querySelectorAll(".dx-scheduler__slot-trigger");
    expect(slotButtons).toHaveLength(7);
    expect(slotButtons[0]).toHaveAttribute("aria-label", expect.stringContaining("Edge Fleet"));
    fireEvent.click(slotButtons[0]);
    expect(onSlotSelect).toHaveBeenCalledTimes(1);
  });
});
