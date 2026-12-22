import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Gantt, type GanttDependency, type GanttTask } from "./Gantt.js";

const TASKS: GanttTask[] = [
  {
    id: "p1",
    title: "Phase 1",
    start: new Date(2026, 11, 1),
    end: new Date(2026, 11, 10),
    progress: 50,
  },
  {
    id: "t1",
    parentId: "p1",
    title: "Design",
    start: new Date(2026, 11, 1),
    end: new Date(2026, 11, 5),
    progress: 100,
    baselineStart: new Date(2026, 11, 1),
    baselineEnd: new Date(2026, 11, 4),
  },
  {
    id: "t2",
    parentId: "p1",
    title: "Build",
    start: new Date(2026, 11, 5),
    end: new Date(2026, 11, 10),
    progress: 0,
  },
];

const DEPS: GanttDependency[] = [{ from: "t1", to: "t2", type: "FS" }];

describe("Gantt", () => {
  it("renders hierarchy, collapses/expands summary rows, and triggers zoom change", () => {
    const onZoom = vi.fn();
    render(
      <Gantt
        tasks={TASKS}
        dependencies={DEPS}
        showCriticalPath
        showBaselines
        onZoomLevelChange={onZoom}
      />,
    );

    expect(screen.getAllByText("Phase 1").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Design").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Build").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Collapse Phase 1" }));
    expect(screen.queryByText("Design")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Expand Phase 1" }));
    expect(screen.getAllByText("Design").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    expect(onZoom).toHaveBeenCalledWith("month");
  });

  it("renders unique SVG marker IDs across multiple Gantt instances", () => {
    const { container } = render(
      <>
        <Gantt tasks={TASKS} dependencies={DEPS} />
        <Gantt tasks={TASKS} dependencies={DEPS} />
      </>,
    );

    const markers = Array.from(container.querySelectorAll("marker"));
    expect(markers.length).toBe(2);
    expect(markers[0].id).not.toBe(markers[1].id);
  });

  it("renders dependency SVG connectors and handles task clicks", () => {
    const onTaskClick = vi.fn();
    const { container } = render(
      <Gantt
        tasks={TASKS}
        dependencies={DEPS}
        showCriticalPath
        onTaskClick={onTaskClick}
      />,
    );

    const paths = container.querySelectorAll(".dx-gantt__dep-line");
    expect(paths.length).toBe(1);

    const bars = container.querySelectorAll(".dx-gantt__bar");
    fireEvent.click(bars[1]);
    expect(onTaskClick).toHaveBeenCalledWith(expect.objectContaining({ id: "t1" }));
  });

  it("filters tasks while preserving parent hierarchy", () => {
    render(<Gantt tasks={TASKS} searchable allowEdit />);

    fireEvent.change(screen.getByLabelText("Filter tasks"), {
      target: { value: "Build" },
    });
    expect(screen.getAllByText("Phase 1").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Build").length).toBeGreaterThan(0);
    expect(screen.queryByText("Design")).toBeNull();
  });

  it("supports double-click inline title editing when allowEdit is enabled", () => {
    const onTaskUpdate = vi.fn();
    render(
      <Gantt
        tasks={TASKS}
        columns={[{ id: "title", title: "Task" }]}
        allowEdit
        onTaskUpdate={onTaskUpdate}
      />,
    );

    const [designLabel] = screen.getAllByText("Design");
    fireEvent.doubleClick(designLabel);

    const input = screen.getByLabelText("Edit Design");
    fireEvent.change(input, { target: { value: "UX Design" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onTaskUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "t1", title: "UX Design" }),
    );
  });

  it("cleans up bar drag and pane resize listeners on pointercancel and unmount", () => {
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const onTaskMove = vi.fn();
    const { container, unmount } = render(
      <Gantt tasks={TASKS} allowMove onTaskMove={onTaskMove} />,
    );

    // Bar drag pointercancel cleanup
    const bars = container.querySelectorAll(".dx-gantt__bar");
    fireEvent.pointerDown(bars[1], { clientX: 100 });
    fireEvent.pointerMove(window, { clientX: 200 });
    fireEvent.pointerCancel(window);
    expect(onTaskMove).not.toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalledWith("pointercancel", expect.any(Function));

    removeSpy.mockClear();

    const splitter = screen.getByRole("separator", { name: "Resize task table" });
    fireEvent.pointerDown(splitter, { clientX: 260 });
    fireEvent.pointerCancel(window);
    expect(removeSpy).toHaveBeenCalledWith("pointermove", expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith("pointerup", expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith("pointercancel", expect.any(Function));

    removeSpy.mockClear();

    fireEvent.pointerDown(splitter, { clientX: 260 });
    unmount();
    expect(removeSpy).toHaveBeenCalledWith("pointermove", expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith("pointerup", expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith("pointercancel", expect.any(Function));

    removeSpy.mockRestore();
  });
});
