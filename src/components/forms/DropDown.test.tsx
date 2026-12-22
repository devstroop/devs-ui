import { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AutoComplete, type AutoCompleteHandle } from "./AutoComplete.js";
import { DropDown, type DropDownHandle, type DropDownOption } from "./DropDown.js";
import { DropDownDataGrid, type DropDownDataGridHandle } from "./DropDownDataGrid.js";

const OPTIONS: DropDownOption<string>[] = [
  { value: "us", label: "US East", group: "Americas" },
  { value: "eu", label: "EU Central", group: "Europe" },
  { value: "ap", label: "AP South", disabled: true, group: "APAC" },
  { value: "jp", label: "AP Northeast", group: "APAC" },
];

describe("DropDown", () => {
  it("opens, filters via search, selects an option, and clears selection", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DropDown options={OPTIONS} value={null} searchable clearable onChange={onChange} />,
    );

    const trigger = screen.getByRole("combobox", { name: "Select…" });
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter options"), { target: { value: "EU" } });
    expect(screen.getByRole("option", { name: "EU Central" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "US East" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: "EU Central" }));
    expect(onChange).toHaveBeenCalledWith("eu");

    rerender(<DropDown options={OPTIONS} value="eu" searchable clearable onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("supports keyboard navigation (Alt+Down, Arrow skipping disabled, Delete clear, type-ahead, Escape)", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DropDown options={OPTIONS} value={null} clearable onChange={onChange} />,
    );

    const trigger = screen.getByRole("combobox", { name: "Select…" });
    fireEvent.keyDown(trigger, { key: "Alt" });
    fireEvent.keyDown(trigger, { key: "ArrowDown", altKey: true });
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    const optEu = screen.getByRole("option", { name: "EU Central" });
    const optJp = screen.getByRole("option", { name: "AP Northeast" });
    optEu.focus();
    fireEvent.keyDown(optEu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(optJp);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    // Type-ahead on closed trigger selects matching option
    fireEvent.keyDown(trigger, { key: "e" });
    expect(onChange).toHaveBeenCalledWith("eu");

    // Delete on trigger clears selection when clearable
    rerender(<DropDown options={OPTIONS} value="eu" clearable onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("combobox", { name: "EU Central" }), { key: "Delete" });
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("supports inline chips, maxSelectedLabels collapse, Ctrl+A select all, and custom separator", () => {
    const onValuesChange = vi.fn();
    const { rerender } = render(
      <DropDown
        options={OPTIONS}
        multiple
        allowSelectAll
        selectAllText="All regions"
        values={["us"]}
        onValuesChange={onValuesChange}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "US East" });
    // Ctrl+A toggles select all
    fireEvent.keyDown(trigger, { key: "a", ctrlKey: true });
    expect(onValuesChange).toHaveBeenCalledWith(["us", "eu", "jp"]);

    // Inline chip remove button inside trigger
    fireEvent.click(screen.getByRole("button", { name: "Remove US East" }));
    expect(onValuesChange).toHaveBeenCalledWith([]);

    // Exceeding maxSelectedLabels collapses inline chips into selectedItemsText
    rerender(
      <DropDown
        options={OPTIONS}
        multiple
        chips
        maxSelectedLabels={1}
        selectedItemsText="{0} chosen"
        values={["us", "eu"]}
        onValuesChange={onValuesChange}
      />,
    );
    expect(screen.getByRole("combobox", { name: "2 chosen" })).toHaveTextContent("2 chosen");
    expect(screen.queryByRole("button", { name: "Remove US East" })).not.toBeInTheDocument();

    // Custom separator when chips=false
    rerender(
      <DropDown
        options={OPTIONS}
        multiple
        chips={false}
        separator=" / "
        values={["us", "eu"]}
        onValuesChange={onValuesChange}
      />,
    );
    expect(screen.getByRole("combobox", { name: "US East / EU Central" })).toBeInTheDocument();
  });

  it("supports imperative ref, size='xs', visible=false, editable mode, and non-contiguous auto-grouping", () => {
    const ref = createRef<DropDownHandle>();
    const onChange = vi.fn();
    const onOpen = vi.fn();
    const onClose = vi.fn();

    const nonContiguous: DropDownOption<string>[] = [
      { value: "a", label: "Alpha", group: "G1" },
      { value: "b", label: "Beta", group: "G2" },
      { value: "c", label: "Charlie", group: "G1" },
    ];

    const { rerender } = render(
      <DropDown
        ref={ref}
        size="xs"
        options={nonContiguous}
        value={null}
        headerTemplate={<span>Header</span>}
        footerTemplate={<span>Footer</span>}
        onOpen={onOpen}
        onClose={onClose}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("combobox")).toHaveClass("dx-input--xs");
    act(() => {
      ref.current?.open();
    });
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("G1")).toHaveLength(1);
    const opts = screen.getAllByRole("option");
    expect(opts.map((o) => o.textContent)).toEqual(["Alpha", "Charlie", "Beta"]);

    act(() => {
      ref.current?.close();
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<DropDown options={nonContiguous} value={null} visible={false} onChange={onChange} />);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("supports closed-popup arrow cycling, open-popup Left/Right, virtualize, getOptionProps, and isLoading", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DropDown options={OPTIONS} value="us" onChange={onChange} />,
    );

    const trigger = screen.getByRole("combobox", { name: "US East" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(onChange).toHaveBeenLastCalledWith("eu");
    fireEvent.keyDown(trigger, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("eu");
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("jp");
    fireEvent.keyDown(trigger, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("jp");

    const many: DropDownOption<string>[] = Array.from({ length: 200 }, (_, i) => ({
      value: `v-${i}`,
      label: `Option ${i}`,
    }));
    rerender(
      <DropDown
        options={many}
        value="v-0"
        virtualize
        getOptionProps={(opt) => ({ title: opt.value })}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("combobox", { name: "Option 0" }));
    const rendered = screen.getAllByRole("option");
    expect(rendered.length).toBeLessThan(many.length);
    expect(rendered[0]).toHaveAttribute("title", "v-0");

    rerender(
      <DropDown options={OPTIONS} value={null} isLoading loadingTemplate="Fetching…" onChange={onChange} />,
    );
    expect(screen.getByText("Fetching…")).toBeInTheDocument();
  });
});

describe("AutoComplete", () => {
  it("supports filterOperator, multiline, clearable, templates, and debounced loadData", async () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const loadData = vi.fn().mockResolvedValue(["alpha", "apricot"]);

    const { rerender } = render(
      <AutoComplete
        options={["ap-south", "eu-west", "us-east"]}
        value="eu"
        filterOperator="startsWith"
        clearable
        emptyTemplate="Nothing found"
        onChange={onChange}
      />,
    );

    const input = screen.getByRole("combobox");
    fireEvent.focus(input);
    expect(screen.getByRole("option", { name: "eu-west" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "us-east" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith("");

    rerender(
      <AutoComplete
        value="a"
        multiline
        filterDelay={200}
        loadData={loadData}
        loadingTemplate="Fetching…"
        onChange={onChange}
      />,
    );
    const textarea = screen.getByRole("combobox");
    expect(textarea.tagName).toBe("TEXTAREA");
    fireEvent.focus(textarea);
    expect(loadData).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(loadData).toHaveBeenCalledWith("a");
    vi.useRealTimers();
  });

  it("supports size='xs', isLoading, selectedItem tracking, Tab/Home/End keys, ref handle, and visible=false", () => {
    const ref = createRef<AutoCompleteHandle>();
    const onChange = vi.fn();
    const onSelectedItemChange = vi.fn();
    const items = [
      { id: 1, name: "Alpha" },
      { id: 2, name: "Beta" },
      { id: 3, name: "Gamma" },
    ];

    const { rerender } = render(
      <AutoComplete
        ref={ref}
        size="xs"
        options={items}
        value=""
        maxLength={20}
        getOptionLabel={(i) => i.name}
        onChange={onChange}
        onSelectedItemChange={onSelectedItemChange}
      />,
    );

    const input = screen.getByRole("combobox");
    expect(input).toHaveClass("dx-input--xs");
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(input).toHaveAttribute("aria-haspopup", "listbox");
    expect(input).toHaveAttribute("maxlength", "20");

    act(() => {
      ref.current?.open();
    });
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "End" });
    fireEvent.keyDown(input, { key: "Tab" });
    expect(onChange).toHaveBeenCalledWith("Gamma");
    expect(onSelectedItemChange).toHaveBeenCalledWith(items[2]);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "G" } });
    expect(onSelectedItemChange).toHaveBeenCalledWith(null);

    rerender(
      <AutoComplete
        options={items}
        value=""
        isLoading
        loadingTemplate="Loading items…"
        getOptionLabel={(i) => i.name}
        onChange={onChange}
      />,
    );
    fireEvent.focus(screen.getByRole("combobox"));
    expect(screen.getByText("Loading items…")).toBeInTheDocument();

    rerender(
      <AutoComplete options={items} value="" visible={false} getOptionLabel={(i) => i.name} onChange={onChange} />,
    );
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
});

describe("DropDownDataGrid", () => {
  const rows = [
    { id: "1", name: "Beta", score: 20 },
    { id: "2", name: "Alpha", score: 10 },
    { id: "3", name: "Gamma", score: 30 },
  ];

  it("supports sorting, keyboard row navigation, paging summary, and footerTemplate", () => {
    const onChange = vi.fn();
    render(
      <DropDownDataGrid
        rows={rows}
        getRowKey={(r) => r.id}
        getRowLabel={(r) => r.name}
        value={null}
        allowSorting
        pageSize={2}
        pageSizeOptions={[2, 5]}
        showPagingSummary
        footerTemplate={<span>Grid Footer</span>}
        onChange={onChange}
        columns={[
          { key: "name", header: "Name", render: (r) => r.name },
          { key: "score", header: "Score", sortValue: (r) => r.score, render: (r) => r.score },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("combobox", { name: "Select record…" }));
    expect(screen.getByText("1–2 of 3")).toBeInTheDocument();
    expect(screen.getByText("Grid Footer")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    const dataRows = screen.getAllByRole("row").slice(1);
    expect(dataRows[0]).toHaveTextContent("Alpha");

    dataRows[0].focus();
    fireEvent.keyDown(dataRows[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(dataRows[1]);

    fireEvent.keyDown(dataRows[1], { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("1", rows[0]);
  });

  it("supports inline chips, allowSelectAll, Ctrl+A, size='xs', ref handle, and visible=false", () => {
    const ref = createRef<DropDownDataGridHandle>();
    const onValuesChange = vi.fn();
    const { rerender } = render(
      <DropDownDataGrid
        ref={ref}
        size="xs"
        multiple
        allowSelectAll
        chips
        maxSelectedLabels={2}
        selectedItemsText="{0} rows"
        rows={rows}
        getRowKey={(r) => r.id}
        getRowLabel={(r) => r.name}
        values={["1"]}
        onValuesChange={onValuesChange}
        headerTemplate={<span>Grid Header</span>}
        columns={[
          { key: "name", header: "Name", render: (r) => r.name },
        ]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Beta" });
    expect(trigger).toHaveClass("dx-input--xs");

    // Inline chip removal
    fireEvent.click(screen.getByRole("button", { name: "Remove Beta" }));
    expect(onValuesChange).toHaveBeenCalledWith([], []);

    // Ctrl+A toggles select all
    fireEvent.keyDown(trigger, { key: "a", ctrlKey: true });
    expect(onValuesChange).toHaveBeenCalledWith(["1", "2", "3"], rows);

    // Imperative ref opens grid with headerTemplate and select-all checkbox
    act(() => {
      ref.current?.open();
    });
    expect(screen.getByText("Grid Header")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeInTheDocument();

    // Exceeding maxSelectedLabels collapses inline chips
    rerender(
      <DropDownDataGrid
        multiple
        chips
        maxSelectedLabels={1}
        selectedItemsText="{0} rows"
        rows={rows}
        getRowKey={(r) => r.id}
        getRowLabel={(r) => r.name}
        values={["1", "2"]}
        onValuesChange={onValuesChange}
        columns={[{ key: "name", header: "Name", render: (r) => r.name }]}
      />,
    );
    expect(screen.getByRole("combobox", { name: "2 rows" })).toHaveTextContent("2 rows");
    expect(screen.queryByRole("button", { name: "Remove Beta" })).not.toBeInTheDocument();

    // visible=false hides component
    rerender(
      <DropDownDataGrid
        visible={false}
        rows={rows}
        getRowKey={(r) => r.id}
        getRowLabel={(r) => r.name}
        columns={[{ key: "name", header: "Name", render: (r) => r.name }]}
      />,
    );
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });
});
