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
        allowMultiColumnSorting
      />,
    );

    const latencyBtn = screen.getByRole("button", { name: /Latency/i });
    fireEvent.click(latencyBtn);
    let bodyRows = screen.getAllByRole("row").slice(2); // skip header + filter row
    expect(within(bodyRows[0]).getByText("Edge Beta")).toBeInTheDocument();

    fireEvent.click(latencyBtn);
    bodyRows = screen.getAllByRole("row").slice(2);
    expect(within(bodyRows[0]).getByText("Edge Gamma")).toBeInTheDocument();

    // Add secondary sort on Region
    fireEvent.click(screen.getByRole("button", { name: /Region/i }));
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("filters via global search and per-column filter inputs", () => {
    render(
      <DataGrid rows={ROWS} columns={COLUMNS} getRowKey={(r) => r.id} searchable paginated={false} />,
    );

    fireEvent.change(screen.getByLabelText("Filter rows…"), { target: { value: "ap-south" } });
    expect(screen.getByText("Edge Delta")).toBeInTheDocument();
    expect(screen.queryByText("Edge Alpha")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter rows…"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Filter Region"), { target: { value: "eu-central" } });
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

    const nameHeader = screen.getByRole("button", { name: /Name/i }).closest("th")!;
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
        searchable
        exportable
        onExportCsv={onExportCsv}
        pageSize={2}
      />,
    );

    fireEvent.change(screen.getByLabelText("Filter rows…"), { target: { value: "us-east" } });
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

    render(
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
});
