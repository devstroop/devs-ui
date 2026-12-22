import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Pager } from "./Pager.js";

describe("Pager", () => {
  it("supports horizontalAlign, density, allowReload, pagingSummaryFormat, and alwaysVisible=false", () => {
    const onReload = vi.fn();
    const { container, rerender } = render(
      <Pager
        total={50}
        page={2}
        pageSize={10}
        onPageChange={vi.fn()}
        horizontalAlign="center"
        density="compact"
        allowReload
        onReload={onReload}
        pagingSummaryFormat="Page {0}/{1} ({2} items)"
      />,
    );

    expect(container.querySelector(".dx-pager--align-center")).toBeInTheDocument();
    expect(container.querySelector(".dx-pager--compact")).toBeInTheDocument();
    expect(screen.getByText("Page 2/5 (50 items)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(onReload).toHaveBeenCalledTimes(1);

    rerender(
      <Pager
        total={5}
        page={1}
        pageSize={10}
        alwaysVisible={false}
        onPageChange={vi.fn()}
      />,
    );
    expect(container.querySelector(".dx-pager")).not.toBeInTheDocument();
  });
});
