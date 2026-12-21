import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PickList } from "./PickList.js";

const SOURCE = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const TARGET = [{ value: "c", label: "Gamma" }];

describe("PickList", () => {
  it("supports orientation, moveFilteredItemsOnlyOnMoveAll, onMove, and custom empty templates", () => {
    const onChange = vi.fn();
    const onMove = vi.fn();
    const { container } = render(
      <PickList
        source={SOURCE}
        target={TARGET}
        searchable
        orientation="vertical"
        moveFilteredItemsOnlyOnMoveAll
        onMove={onMove}
        onChange={onChange}
      />,
    );

    expect(container.querySelector(".ui-picklist--vertical")).toBeInTheDocument();

    const searchInputs = screen.getAllByLabelText("Filter…");
    fireEvent.change(searchInputs[0], { target: { value: "Alpha" } });
    fireEvent.click(screen.getByRole("button", { name: "Move all right" }));

    expect(onChange).toHaveBeenCalledWith(
      [{ value: "b", label: "Beta" }],
      [...TARGET, { value: "a", label: "Alpha" }],
    );
    expect(onMove).toHaveBeenCalledWith({
      direction: "toTarget",
      items: [{ value: "a", label: "Alpha" }],
    });
  });

  it("hides headers when showHeader is false and renders emptyTemplate", () => {
    render(
      <PickList
        source={[]}
        target={[]}
        showHeader={false}
        emptyTemplate={<span>Nothing here</span>}
        onChange={vi.fn()}
      />,
    );
    expect(screen.queryByText(/Available/)).not.toBeInTheDocument();
    expect(screen.getAllByText("Nothing here")).toHaveLength(2);
  });
});
