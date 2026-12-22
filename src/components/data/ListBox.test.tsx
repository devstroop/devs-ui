import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListBox, type ListBoxOption } from "./ListBox.js";

const OPTIONS: ListBoxOption[] = [
  { value: "alpha", label: "Alpha" },
  { value: "beta", label: "Beta" },
  { value: "gamma", label: "Gamma", disabled: true },
  { value: "delta", label: "Delta" },
];

describe("ListBox", () => {
  it("supports forwardRef, size, invalid, readOnly, visible=false, and loading/empty templates", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <ListBox
        ref={ref}
        size="xs"
        invalid
        readOnly
        options={OPTIONS}
        value="alpha"
        onChange={onChange}
      />,
    );

    expect(ref.current).toHaveClass("dx-listbox--xs", "dx-listbox--invalid");
    const listbox = screen.getByRole("listbox");
    expect(listbox).toHaveAttribute("aria-readonly", "true");
    expect(listbox).toHaveAttribute("aria-invalid", "true");

    fireEvent.click(screen.getByRole("option", { name: "Beta" }));
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <ListBox
        isLoading
        loadingTemplate={<span>Fetching…</span>}
        options={OPTIONS}
        value={null}
        onChange={onChange}
      />,
    );
    expect(screen.getByText("Fetching…")).toBeInTheDocument();

    rerender(
      <ListBox
        emptyTemplate={<span>Nothing here</span>}
        options={[]}
        value={null}
        onChange={onChange}
      />,
    );
    expect(screen.getByText("Nothing here")).toBeInTheDocument();

    rerender(<ListBox visible={false} options={OPTIONS} value={null} onChange={onChange} />);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports keyboard nav (arrows select in single mode, Delete clears, Ctrl+A toggles selectAll, type-ahead)", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ListBox clearable options={OPTIONS} value="alpha" onChange={onChange} />,
    );

    const alpha = screen.getByRole("option", { name: "Alpha" });
    fireEvent.keyDown(alpha, { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledWith("beta");

    fireEvent.keyDown(alpha, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("beta");

    fireEvent.keyDown(alpha, { key: "d" });
    expect(onChange).toHaveBeenCalledWith("delta");

    fireEvent.keyDown(alpha, { key: "Delete" });
    expect(onChange).toHaveBeenCalledWith(null);

    onChange.mockClear();
    rerender(
      <ListBox
        multiple
        selectAll
        options={OPTIONS}
        value={["alpha"]}
        onChange={onChange}
      />,
    );
    fireEvent.keyDown(screen.getByRole("option", { name: "Alpha" }), {
      key: "a",
      ctrlKey: true,
    });
    expect(onChange).toHaveBeenCalledWith(["alpha", "beta", "delta"]);
  });

  it("supports filterOperator, filterCaseSensitivity, isOptionEqual, getOptionProps, and virtualize", () => {
    const onChange = vi.fn();
    const objs: ListBoxOption<{ id: number; name: string }>[] = [
      { value: { id: 1, name: "Alpha" }, label: "Alpha" },
      { value: { id: 2, name: "alpine" }, label: "alpine" },
      { value: { id: 3, name: "Beta" }, label: "Beta" },
    ];
    const { rerender } = render(
      <ListBox
        searchable
        filterOperator="startsWith"
        filterCaseSensitivity="caseSensitive"
        isOptionEqual={(a, b) => a.id === b.id}
        getOptionProps={(opt) => ({ "data-id": opt.value.id } as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        options={objs}
        value={{ id: 1, name: "Alpha" }}
        onChange={onChange}
      />,
    );

    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "Al" } });
    expect(screen.getByRole("option", { name: "Alpha" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "Alpha" })).toHaveAttribute("data-id", "1");
    expect(screen.queryByRole("option", { name: "alpine" })).not.toBeInTheDocument();

    const many = Array.from({ length: 100 }, (_, i) => ({
      value: `n-${i}`,
      label: `Item ${i}`,
    }));
    rerender(
      <ListBox
        key="virt"
        virtualize
        itemHeight={30}
        maxHeight={150}
        options={many}
        value="n-0"
        onChange={() => {}}
      />,
    );
    expect(screen.getAllByRole("option").length).toBeLessThan(30);
  });
});
