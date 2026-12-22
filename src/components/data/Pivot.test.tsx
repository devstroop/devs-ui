import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Pivot } from "./Pivot.js";

const DATA = [
  { region: "North", city: "NYC", quarter: "Q1", revenue: 100, orders: 10 },
  { region: "North", city: "Boston", quarter: "Q2", revenue: 50, orders: 5 },
  { region: "South", city: "Austin", quarter: "Q1", revenue: 80, orders: 8 },
  { region: "West", city: "SF", quarter: "Q1", revenue: 30, orders: 3 },
];

describe("Pivot", () => {
  it("supports multi-level drill-down, fields picker, and filtering", () => {
    const onFieldsChange = vi.fn();
    render(
      <Pivot
        data={DATA}
        rowFields={["region", "city"]}
        columnFields={["quarter"]}
        aggregates={[{ field: "revenue", aggregate: "sum", label: "Rev" }]}
        allowFieldsPicking
        allowFiltering
        onFieldsChange={onFieldsChange}
      />,
    );

    expect(screen.getByText("North")).toBeTruthy();
    expect(screen.getByText("NYC")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Collapse North" }));
    expect(screen.queryByText("NYC")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Fields" }));
    expect(screen.getByRole("region", { name: "Pivot fields picker" })).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Filter pivot rows and columns"), {
      target: { value: "Austin" },
    });
    expect(screen.getByText("South")).toBeTruthy();
    expect(screen.queryByText("West")).toBeNull();

    // Footer column & grand totals must reflect filtered data (80), not unfiltered (260)
    const table = screen.getByRole("table");
    const tfoot = table.querySelector("tfoot")!;
    expect(within(tfoot).getAllByText("80").length).toBeGreaterThanOrEqual(2);
    expect(within(tfoot).queryByText("260")).toBeNull();
  });

  it("supports aggregate switcher and empty state", () => {
    const { rerender } = render(
      <Pivot
        data={DATA}
        rowField="region"
        columnField="quarter"
        valueField="revenue"
        allowAggregateSwitch
      />,
    );

    fireEvent.change(screen.getByLabelText("Pivot aggregation"), {
      target: { value: "count" },
    });
    const tfoot = screen.getByRole("table").querySelector("tfoot")!;
    expect(within(tfoot).getByText("4")).toBeTruthy();

    rerender(
      <Pivot
        data={[]}
        rowField="region"
        columnField="quarter"
        valueField="revenue"
        emptyLabel="No pivot rows"
      />,
    );
    expect(screen.getByText("No pivot rows")).toBeTruthy();
  });

  it("supports Top-N grouping with Others bucket", () => {
    render(
      <Pivot
        data={DATA}
        rowField="region"
        columnField="quarter"
        valueField="revenue"
        topN={2}
        othersText="Other Regions"
      />,
    );

    expect(screen.getByText("North")).toBeTruthy();
    expect(screen.getByText("South")).toBeTruthy();
    expect(screen.getByText("Other Regions")).toBeTruthy();
    expect(screen.queryByText("West")).toBeNull();
  });
});
