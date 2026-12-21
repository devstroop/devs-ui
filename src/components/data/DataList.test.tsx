import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DataList } from "./DataList.js";

describe("DataList", () => {
  it("supports wrapItems, pagerPosition both, pageSizeOptions, and custom emptyTemplate", () => {
    const items = Array.from({ length: 6 }, (_, i) => ({ id: `i${i}`, name: `Item ${i + 1}` }));
    const { container, rerender } = render(
      <DataList
        items={items}
        getItemKey={(x) => x.id}
        renderItem={(x) => <div>{x.name}</div>}
        wrapItems
        minItemWidth={200}
        pageSize={2}
        pageSizeOptions={[2, 4]}
        pagerPosition="both"
      />,
    );

    const grid = container.querySelector(".ui-datalist__grid") as HTMLElement;
    expect(grid.style.gridTemplateColumns).toContain("auto-fill");
    expect(screen.getAllByText("1–2 of 6")).toHaveLength(2);

    rerender(
      <DataList
        items={[]}
        getItemKey={(x: { id: string }) => x.id}
        renderItem={() => null}
        emptyTemplate={<span>Custom Empty List</span>}
      />,
    );
    expect(screen.getByText("Custom Empty List")).toBeInTheDocument();
  });

  it("invokes loadData when paging changes", () => {
    const loadData = vi.fn();
    const items = Array.from({ length: 4 }, (_, i) => ({ id: `i${i}`, name: `Item ${i + 1}` }));
    render(
      <DataList
        items={items}
        getItemKey={(x) => x.id}
        renderItem={(x) => <div>{x.name}</div>}
        pageSize={2}
        loadData={loadData}
      />,
    );

    expect(loadData).toHaveBeenCalledWith({ page: 1, pageSize: 2 });
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(loadData).toHaveBeenCalledWith({ page: 2, pageSize: 2 });
  });
});
