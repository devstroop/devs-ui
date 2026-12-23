import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DataGrid, formatDataGridCsv, type DataGridColumn } from "./DataGrid.js";

interface ServerRow {
  id: string;
  name: string;
  region: string;
  latency: number;
  note?: string;
}

const ROWS: ServerRow[] = [
  { id: "s1", name: "Edge Alpha", region: "us-east", latency: 42, note: 'Primary, "fast"' },
  { id: "s2", name: "Edge Beta", region: "eu-central", latency: 18, note: "Backup" },
  { id: "s3", name: "Edge Gamma", region: "us-east", latency: 95, note: "Line1\nLine2" },
  { id: "s4", name: "Edge Delta", region: "ap-south", latency: 31, note: "Active" },
];

const COLUMNS: DataGridColumn<ServerRow>[] = [
  {
    key: "name",
    header: "Name",
    sortable: true,
    filterable: true,
    width: 160,
    pinned: "left",
    render: (r) => r.name,
  },
  {
    key: "region",
    header: "Region",
    sortable: true,
    filterable: true,
    render: (r) => r.region,
  },
  {
    key: "latency",
    header: "Latency (ms)",
    sortable: true,
    width: 120,
    pinned: "right",
    sortValue: (r) => r.latency,
    render: (r) => `${r.latency} ms`,
    footer: "Avg",
  },
];

describe("DataGrid", () => {
  it("sorts ascending, descending, and resets on third click, and supports multi-column sort", () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        filterMode="simple"
        allowMultiColumnSorting
      />,
    );

    const latencyBtn = screen.getByRole("button", { name: /Latency/i });
    fireEvent.click(latencyBtn);
    let bodyRows = screen.getAllByRole("row").slice(1); // skip header row
    expect(within(bodyRows[0]).getByText("Edge Beta")).toBeInTheDocument();

    fireEvent.click(latencyBtn);
    bodyRows = screen.getAllByRole("row").slice(1);
    expect(within(bodyRows[0]).getByText("Edge Gamma")).toBeInTheDocument();

    // Add secondary sort on Region
    fireEvent.click(screen.getByRole("button", { name: /^Region$/i }));
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("filters via header popup filter inputs without rendering a filter row or buried search bar", () => {
    const { container } = render(
      <DataGrid rows={ROWS} columns={COLUMNS} getRowKey={(r) => r.id} paginated={false} filterMode="simple" />,
    );

    expect(container.querySelector(".dx-datagrid__filter-row")).not.toBeInTheDocument();
    expect(container.querySelector(".dx-search-field")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Filter Region" }));
    fireEvent.change(screen.getByLabelText("Filter Region input"), { target: { value: "eu-central" } });
    expect(screen.getByText("Edge Beta")).toBeInTheDocument();
    expect(screen.queryByText("Edge Delta")).not.toBeInTheDocument();
  });

  it("supports multiple row selection, select-all, and row expansion", () => {
    const onSelectionChange = vi.fn();
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
        expandable
        renderExpandedRow={(r) => <div>Details for {r.name}</div>}
      />,
    );

    fireEvent.click(screen.getByLabelText("Select row s1"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["s1"]);

    fireEvent.click(screen.getByLabelText("Select all visible rows"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["s1", "s2", "s3", "s4"]);

    const expandBtns = screen.getAllByRole("button", { name: "Expand row" });
    fireEvent.click(expandBtns[0]);
    expect(screen.getByText("Details for Edge Alpha")).toBeInTheDocument();
  });

  it("groups rows and toggles group collapse", () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        groupBy="region"
      />,
    );

    expect(screen.getByText("Edge Alpha")).toBeInTheDocument();
    const usEastToggle = screen.getByRole("button", { name: /us-east/i });
    fireEvent.click(usEastToggle);
    expect(screen.queryByText("Edge Alpha")).not.toBeInTheDocument();
    expect(screen.getByText("Edge Beta")).toBeInTheDocument();
  });

  it("edits a row inline and invokes onRowSave / onRowCancel", () => {
    const onRowSave = vi.fn();
    const onRowCancel = vi.fn();
    render(
      <DataGrid
        rows={ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        editable
        onRowSave={onRowSave}
        onRowCancel={onRowCancel}
      />,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    const nameInput = screen.getByLabelText("Edit Name");
    fireEvent.change(nameInput, { target: { value: "Edge Alpha Renamed" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onRowSave).toHaveBeenCalledWith(
      ROWS[0],
      expect.objectContaining({ name: "Edge Alpha Renamed" }),
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Edit" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onRowCancel).toHaveBeenCalledWith(ROWS[1]);
  });

  it("toggles column visibility via column picker", () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        allowColumnPicking
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Columns/i }));
    const regionCheckbox = screen.getByRole("checkbox", { name: "Region" });
    fireEvent.click(regionCheckbox);
    expect(screen.queryByRole("button", { name: /^Region$/i })).not.toBeInTheDocument();
  });

  it("applies sticky pinned classes and logical inline offsets for left and right pinned columns", () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        selectionMode="multiple"
      />,
    );

    const nameHeader = screen.getByRole("button", { name: /^Name$/i }).closest("th")!;
    expect(nameHeader.className).toContain("dx-datagrid__cell--pinned-left");
    expect(nameHeader.className).toContain("dx-datagrid__cell--pinned-left-edge");
    expect(nameHeader.style.insetInlineStart).toBe("36px");

    const latencyHeader = screen.getByRole("button", { name: /Latency/i }).closest("th")!;
    expect(latencyHeader.className).toContain("dx-datagrid__cell--pinned-right");
    expect(latencyHeader.className).toContain("dx-datagrid__cell--pinned-right-edge");
    expect(latencyHeader.style.insetInlineEnd).toBe("0px");
  });

  it("formats RFC-4180 CSV and triggers onExportCsv with filtered & sorted rows", () => {
    const csvDirect = formatDataGridCsv(ROWS, [
      ...COLUMNS,
      { key: "note", header: "Note", render: (r) => r.note },
      { key: "hidden", header: "Secret", exportable: false, render: () => "x" },
    ]);
    expect(csvDirect).toContain('Name,Region,Latency (ms),Note\r\n');
    expect(csvDirect).toContain('"Primary, ""fast"""');
    expect(csvDirect).toContain('"Line1\nLine2"');
    expect(csvDirect).not.toContain("Secret");

    const onExportCsv = vi.fn();
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        filterMode="simple"
        exportable
        onExportCsv={onExportCsv}
        pageSize={2}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter Region" }));
    fireEvent.change(screen.getByLabelText("Filter Region input"), { target: { value: "us-east" } });
    fireEvent.click(screen.getByRole("button", { name: /Export CSV/i }));
    expect(onExportCsv).toHaveBeenCalledTimes(1);
    const [csv, exportedRows] = onExportCsv.mock.calls[0];
    expect(exportedRows).toHaveLength(2);
    expect(csv).toContain("Edge Alpha,us-east,42");
    expect(csv).toContain("Edge Gamma,us-east,95");
  });

  it("renders banded composite headers, supports frozen alias, checkboxList filter, in-cell editing, and settings", () => {
    const onRowSave = vi.fn();
    const onSettingsChange = vi.fn();
    const bandedCols: DataGridColumn<ServerRow>[] = [
      { key: "name", header: "Name", frozen: "left", width: 150, render: (r) => r.name },
      {
        key: "metrics",
        header: "Metrics",
        children: [
          {
            key: "region",
            header: "Region",
            filterable: true,
            filterMode: "checkboxList",
            render: (r) => r.region,
          },
          { key: "latency", header: "Latency", render: (r) => `${r.latency}` },
        ],
      },
    ];

    const { container } = render(
      <DataGrid
        rows={ROWS}
        columns={bandedCols}
        getRowKey={(r) => r.id}
        paginated={false}
        editable
        editMode="cell"
        onRowSave={onRowSave}
        onSettingsChange={onSettingsChange}
      />,
    );

    expect(container.querySelector(".dx-datagrid__filter-row")).not.toBeInTheDocument();
    expect(screen.getByText("Metrics").closest("th")).toHaveAttribute("colspan", "2");
    expect(screen.getByText("Name").closest("th")?.className).toContain("dx-datagrid__cell--pinned-left");

    // CheckboxList filter
    fireEvent.click(screen.getByRole("button", { name: /Filter Region/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: "ap-south" }));
    expect(screen.getByText("Edge Delta")).toBeInTheDocument();
    expect(screen.queryByText("Edge Alpha")).not.toBeInTheDocument();

    // In-cell edit
    fireEvent.click(screen.getByText("Edge Delta"));
    const input = screen.getByLabelText("Edit Name");
    fireEvent.change(input, { target: { value: "Edge Delta Updated" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onRowSave).toHaveBeenCalledWith(ROWS[3], { name: "Edge Delta Updated" });
    expect(onSettingsChange).toHaveBeenCalled();
  });

  it("wires ARIA attributes, Escape focus return, and outside-pointer dismissal on checkboxList filter menu", () => {
    const cols: DataGridColumn<ServerRow>[] = [
      { key: "name", header: "Name", render: (r) => r.name },
      {
        key: "region",
        header: "Region",
        filterable: true,
        filterMode: "checkboxList",
        render: (r) => r.region,
      },
    ];
    render(
      <DataGrid rows={ROWS} columns={cols} getRowKey={(r) => r.id} paginated={false} />,
    );

    const trigger = screen.getByRole("button", { name: /Filter Region/i });
    expect(trigger).toHaveAttribute("aria-haspopup", "true");
    const menuId = trigger.getAttribute("aria-controls");
    expect(menuId).toBeTruthy();

    fireEvent.click(trigger);
    const menu = screen.getByRole("group", { name: "Filter options for Region" });
    expect(menu).toHaveAttribute("id", menuId);

    // Escape closes and returns focus to trigger
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("group", { name: "Filter options for Region" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Outside pointerdown closes menu without stealing focus
    fireEvent.click(trigger);
    expect(screen.getByRole("group", { name: "Filter options for Region" })).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("group", { name: "Filter options for Region" })).not.toBeInTheDocument();
  });

  it("includes active pageSize in Pager pageSizeOptions even when omitted from defaults", () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        pageSize={2}
      />,
    );

    const select = screen.getByLabelText("Rows") as HTMLSelectElement;
    const values = Array.from(select.options).map((o) => o.value);
    expect(values).toEqual(["2", "10", "25", "50"]);
    expect(select.value).toBe("2");
  });

  it("displays visible count, supports Show all, and dismisses column picker on Escape and outside click", () => {
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        allowColumnPicking
      />,
    );

    const trigger = screen.getByRole("button", { name: /Columns \(3\/3\)/i });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("checkbox", { name: "Region" }));
    expect(screen.getByRole("button", { name: /Columns \(2\/3\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show all" }));
    expect(screen.getByRole("button", { name: /Columns \(3\/3\)/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("group", { name: "Columns" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    expect(screen.getByRole("group", { name: "Columns" })).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("group", { name: "Columns" })).not.toBeInTheDocument();
  });

  it("invokes onColumnResize when resizing via keyboard", () => {
    const onColumnResize = vi.fn();
    render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        allowColumnResize
        onColumnResize={onColumnResize}
      />,
    );

    const separator = screen.getByRole("separator", { name: "Resize Name column" });
    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onColumnResize).toHaveBeenCalledWith("name", 172);
  });

  it("supports filterMode='advanced' without a second filter row, evaluating operators, logic, Clear/Apply, and Escape", () => {
    const cols: DataGridColumn<ServerRow>[] = [
      { key: "name", header: "Name", sortable: true, filterable: true, render: (r) => r.name },
      { key: "region", header: "Region", sortable: true, filterable: true, render: (r) => r.region },
      {
        key: "latency",
        header: "Latency",
        sortable: true,
        filterable: true,
        render: (r) => `${r.latency} ms`,
      },
      { key: "note", header: "Note", filterable: true, render: (r) => r.note ?? "" },
    ];
    const rowsWithEmpty: ServerRow[] = [
      ...ROWS,
      { id: "s5", name: "Edge Epsilon", region: "eu-west", latency: 120, note: "" },
    ];

    const { container } = render(
      <DataGrid
        rows={rowsWithEmpty}
        columns={cols}
        getRowKey={(r) => r.id}
        paginated={false}
        filterMode="advanced"
      />,
    );

    // No second filter row
    expect(container.querySelector(".dx-datagrid__filter-row")).not.toBeInTheDocument();

    // Open Latency popover and filter > 40
    const latencyTrigger = screen.getByRole("button", { name: "Filter Latency" });
    fireEvent.click(latencyTrigger);
    expect(screen.getByRole("dialog", { name: "Filter Latency" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Operator 1 for Latency"), { target: { value: "gt" } });
    fireEvent.change(screen.getByLabelText("Value 1 for Latency"), { target: { value: "40" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText("Edge Alpha")).toBeInTheDocument(); // 42
    expect(screen.getByText("Edge Gamma")).toBeInTheDocument(); // 95
    expect(screen.getByText("Edge Epsilon")).toBeInTheDocument(); // 120
    expect(screen.queryByText("Edge Beta")).not.toBeInTheDocument(); // 18
    expect(screen.queryByText("Edge Delta")).not.toBeInTheDocument(); // 31

    // Two-condition OR on Latency: < 20 OR > 100
    fireEvent.click(latencyTrigger);
    fireEvent.change(screen.getByLabelText("Operator 1 for Latency"), { target: { value: "lt" } });
    fireEvent.change(screen.getByLabelText("Value 1 for Latency"), { target: { value: "20" } });
    fireEvent.change(screen.getByLabelText("Logical operator for Latency"), { target: { value: "or" } });
    fireEvent.change(screen.getByLabelText("Operator 2 for Latency"), { target: { value: "gt" } });
    fireEvent.change(screen.getByLabelText("Value 2 for Latency"), { target: { value: "100" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(screen.getByText("Edge Beta")).toBeInTheDocument(); // 18
    expect(screen.getByText("Edge Epsilon")).toBeInTheDocument(); // 120
    expect(screen.queryByText("Edge Alpha")).not.toBeInTheDocument();

    // Clear resets rows
    fireEvent.click(latencyTrigger);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Edge Alpha")).toBeInTheDocument();
    expect(screen.getByText("Edge Delta")).toBeInTheDocument();

    // isEmpty on Note
    const noteTrigger = screen.getByRole("button", { name: "Filter Note" });
    fireEvent.click(noteTrigger);
    fireEvent.change(screen.getByLabelText("Operator 1 for Note"), { target: { value: "isEmpty" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText("Edge Epsilon")).toBeInTheDocument();
    expect(screen.queryByText("Edge Alpha")).not.toBeInTheDocument();

    // Escape closes popover and returns focus
    fireEvent.click(noteTrigger);
    expect(screen.getByRole("dialog", { name: "Filter Note" })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Filter Note" })).not.toBeInTheDocument();
    expect(noteTrigger).toHaveFocus();
  });

  it("renders themed CheckBox selection controls and toggles scroll-edge classes on horizontal scroll", () => {
    const { container } = render(
      <DataGrid
        rows={ROWS}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        paginated={false}
        selectionMode="multiple"
        striped
      />,
    );

    const selectAll = screen.getByLabelText("Select all visible rows");
    expect(selectAll.className).toContain("dx-checkbox__input");
    const rowCheck = screen.getByLabelText("Select row s1");
    expect(rowCheck.className).toContain("dx-checkbox__input");

    const grid = container.querySelector(".dx-datagrid")!;
    const scrollWrap = container.querySelector(".dx-table-wrap")!;
    Object.defineProperty(scrollWrap, "scrollWidth", { value: 900, configurable: true });
    Object.defineProperty(scrollWrap, "clientWidth", { value: 500, configurable: true });
    Object.defineProperty(scrollWrap, "scrollLeft", { value: 120, configurable: true });

    fireEvent.scroll(scrollWrap);
    expect(grid.className).toContain("dx-datagrid--scrolled-left");
    expect(grid.className).toContain("dx-datagrid--scrolled-right");
  });

  it("supports remote data binding via totalCount and onLoadData without client-side slicing", () => {
    const onLoadData = vi.fn();
    render(
      <DataGrid
        rows={ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowKey={(r) => r.id}
        totalCount={42}
        pageSize={2}
        onLoadData={onLoadData}
      />,
    );

    expect(screen.getByText("1–2 of 42")).toBeInTheDocument();
    expect(screen.getByText("Edge Alpha")).toBeInTheDocument();
    expect(screen.getByText("Edge Beta")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onLoadData).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 2,
        pageSize: 2,
        skip: 2,
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: /Latency/i }));
    expect(onLoadData).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        sorts: [{ key: "latency", dir: "asc" }],
      }),
    );
  });
});
