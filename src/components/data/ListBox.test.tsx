import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListBox } from "./ListBox.js";

const OPTIONS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "alpine" },
];

describe("ListBox", () => {
  it("respects readOnly, filterOperator, filterCaseSensitivity, and emptyTemplate", () => {
    const onChange = vi.fn();
    render(
      <ListBox
        options={OPTIONS}
        value="a"
        readOnly
        searchable
        filterOperator="startsWith"
        filterCaseSensitivity="default"
        emptyTemplate={<div>Custom empty</div>}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("option", { name: "Beta" }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Filter…"), { target: { value: "Al" } });
    expect(screen.getByRole("option", { name: "Alpha" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "alpine" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter…"), { target: { value: "ZZZ" } });
    expect(screen.getByText("Custom empty")).toBeInTheDocument();
  });

  it("invokes loadData on query change and displays loading state", () => {
    const loadData = vi.fn();
    render(
      <ListBox
        options={OPTIONS}
        value={null}
        searchable
        loadData={loadData}
        isLoading
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Filter…"), { target: { value: "be" } });
    expect(loadData).toHaveBeenCalledWith("be");
  });
});
