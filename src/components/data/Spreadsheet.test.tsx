import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import {
  Spreadsheet,
  evaluateSpreadsheetFormula,
  type SpreadsheetSheet,
} from "./Spreadsheet.js";

describe("Spreadsheet", () => {
  it("evaluates arithmetic, IF, COUNT, ROUND, CONCAT, SUM, and AVG formulas", () => {
    const grid = [
      ["10", "20", "=A1*B1+5"],
      ["=SUM(A1:B1)", "=AVG(A1:B1)", "=COUNT(A1:B1)"],
      ['=IF(C1>100,"High","Low")', "=ROUND(10/3,2)", '=CONCAT("v",1)'],
    ];
    expect(evaluateSpreadsheetFormula(grid, grid[0][2])).toBe("205");
    expect(evaluateSpreadsheetFormula(grid, grid[1][0])).toBe("30");
    expect(evaluateSpreadsheetFormula(grid, grid[1][1])).toBe("15");
    expect(evaluateSpreadsheetFormula(grid, grid[1][2])).toBe("2");
    expect(evaluateSpreadsheetFormula(grid, grid[2][0])).toBe("High");
    expect(evaluateSpreadsheetFormula(grid, grid[2][1])).toBe("3.33");
    expect(evaluateSpreadsheetFormula(grid, grid[2][2])).toBe("v1");
  });

  it("supports multi-sheet tabs and toolbar formatting", () => {
    const sheets: SpreadsheetSheet[] = [
      { id: "s1", name: "Budget", data: [["Item", "Cost"], ["Node", "120"]] },
      { id: "s2", name: "Summary", data: [["Total", "120"]] },
    ];
    const onSheetsChange = vi.fn();
    render(
      <Spreadsheet
        sheets={sheets}
        onSheetsChange={onSheetsChange}
        showToolbar
        allowAddSheet
      />,
    );

    expect(screen.getByRole("tab", { name: "Budget" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Summary" })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Summary" }));
    expect(screen.getAllByDisplayValue("Total").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onSheetsChange).toHaveBeenCalled();

    expect(screen.getByRole("button", { name: "Sort ascending" })).toBeTruthy();
    expect(screen.getByLabelText("Text color")).toBeTruthy();
    expect(screen.getByLabelText("Fill color")).toBeTruthy();
    expect(screen.getByLabelText("Borders")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Strikethrough" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Wrap text" })).toBeTruthy();
  });

  it("tracks styles in full-sheet undo/redo and supports row/column insert & delete", () => {
    function Controlled() {
      const [sheets, setSheets] = useState<SpreadsheetSheet[]>([
        { id: "s1", name: "Main", data: [["A", "B"], ["1", "2"]] },
      ]);
      return <Spreadsheet sheets={sheets} onSheetsChange={setSheets} showToolbar allowRowColOps />;
    }
    render(<Controlled />);

    const cellA1 = screen.getByLabelText("Cell A1") as HTMLInputElement;
    expect(cellA1.style.fontWeight).toBe("");

    // Apply Bold and undo/redo it
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(cellA1.style.fontWeight).toBe("700");

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(cellA1.style.fontWeight).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Redo" }));
    expect(cellA1.style.fontWeight).toBe("700");

    // Insert row below & delete row
    expect(screen.getAllByRole("row")).toHaveLength(3); // 1 header + 2 data rows
    fireEvent.click(screen.getByRole("button", { name: "Insert row below" }));
    expect(screen.getAllByRole("row")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Delete row" }));
    expect(screen.getAllByRole("row")).toHaveLength(3);

    // Insert column right & delete column
    expect(screen.getAllByRole("columnheader")).toHaveLength(3); // corner + A + B
    fireEvent.click(screen.getByRole("button", { name: "Insert column right" }));
    expect(screen.getAllByRole("columnheader")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Delete column" }));
    expect(screen.getAllByRole("columnheader")).toHaveLength(3);
  });

  it("supports decimal precision controls, wrap textarea, and sheet rename/delete", () => {
    function Controlled() {
      const [sheets, setSheets] = useState<SpreadsheetSheet[]>([
        {
          id: "s1",
          name: "Metrics",
          data: [["1.5", "Notes"]],
          styles: {
            "0:0": { format: "number", decimals: 1 },
            "0:1": { wrap: true },
          },
        },
        { id: "s2", name: "Archive", data: [["Old"]] },
      ]);
      return (
        <Spreadsheet
          sheets={sheets}
          onSheetsChange={setSheets}
          showToolbar
          allowManageSheets
        />
      );
    }
    render(<Controlled />);

    // Wrap cell renders as textarea
    expect(screen.getByLabelText("Cell B1").tagName).toBe("TEXTAREA");

    // Focus B1 so A1 displays formatted number
    fireEvent.focus(screen.getByLabelText("Cell B1"));
    expect((screen.getByLabelText("Cell A1") as HTMLInputElement).value).toBe("1.5");

    // Increase decimals on A1
    fireEvent.focus(screen.getByLabelText("Cell A1"));
    fireEvent.click(screen.getByRole("button", { name: "Increase decimals" }));
    fireEvent.focus(screen.getByLabelText("Cell B1"));
    expect((screen.getByLabelText("Cell A1") as HTMLInputElement).value).toBe("1.50");

    // Rename Metrics tab
    fireEvent.doubleClick(screen.getByRole("tab", { name: "Metrics" }));
    const renameInput = screen.getByLabelText("Rename Metrics");
    fireEvent.change(renameInput, { target: { value: "KPIs" } });
    fireEvent.keyDown(renameInput, { key: "Enter" });
    expect(screen.getByRole("tab", { name: "KPIs" })).toBeTruthy();

    // Delete Archive tab
    fireEvent.click(screen.getByRole("button", { name: "Delete Archive" }));
    expect(screen.queryByRole("tab", { name: "Archive" })).toBeNull();
  });

  it("preserves ArrowUp/ArrowDown inside wrapped textarea cells", () => {
    render(
      <Spreadsheet
        sheets={[
          {
            id: "s1",
            name: "Notes",
            data: [
              ["Line 1\nLine 2"],
              ["Row 2"],
            ],
            styles: {
              "0:0": { wrap: true },
            },
          },
        ]}
      />,
    );

    const textarea = screen.getByLabelText("Cell A1");
    expect(textarea.tagName).toBe("TEXTAREA");
    fireEvent.focus(textarea);

    const downEvt = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    textarea.dispatchEvent(downEvt);
    expect(downEvt.defaultPrevented).toBe(false);

    const upEvt = new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true });
    textarea.dispatchEvent(upEvt);
    expect(upEvt.defaultPrevented).toBe(false);

    // Regular input cell still intercepts ArrowUp to move to row 1
    const row2Input = screen.getByLabelText("Cell A2");
    expect(row2Input.tagName).toBe("INPUT");
    fireEvent.focus(row2Input);
    const inputUpEvt = new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true });
    row2Input.dispatchEvent(inputUpEvt);
    expect(inputUpEvt.defaultPrevented).toBe(true);
  });

  it("prefixes formula-injection characters in exported CSV while keeping negative numbers plain", async () => {
    let exportedBlob: Blob | null = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    URL.createObjectURL = vi.fn((blob: Blob) => {
      exportedBlob = blob;
      return "blob:mock-csv";
    });
    URL.revokeObjectURL = vi.fn();

    try {
      render(
        <Spreadsheet
          data={[
            ["@SUM(1,1)", "+cmd|'/C calc'!A0", "-42", '=CONCAT("=","cmd")'],
          ]}
          allowCsvExport
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));
      expect(exportedBlob).not.toBeNull();

      const csvText = await exportedBlob!.text();
      expect(csvText).toBe("\"'@SUM(1,1)\",'+cmd|'/C calc'!A0,-42,'=cmd");
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
      clickSpy.mockRestore();
    }
  });

  it("renders merged cells with rowSpan/colSpan and preserves first-match precedence for overlaps", () => {
    const { container } = render(
      <Spreadsheet
        data={[
          ["A1", "B1", "C1"],
          ["A2", "B2", "C2"],
        ]}
        sheets={[
          {
            id: "m1",
            name: "Merged",
            data: [
              ["A1", "B1", "C1"],
              ["A2", "B2", "C2"],
            ],
            merges: [
              { startRow: 0, startCol: 0, endRow: 1, endCol: 1 },
              { startRow: 0, startCol: 1, endRow: 0, endCol: 2 },
            ],
          },
        ]}
      />,
    );

    const anchorCell = screen.getByLabelText("Cell A1").closest("td")!;
    expect(anchorCell).toHaveAttribute("rowspan", "2");
    expect(anchorCell).toHaveAttribute("colspan", "2");
    expect(screen.queryByLabelText("Cell B1")).toBeNull();
    expect(screen.queryByLabelText("Cell A2")).toBeNull();
    expect(screen.queryByLabelText("Cell B2")).toBeNull();
    expect(screen.queryByLabelText("Cell C1")).toBeNull();
    expect(screen.getByLabelText("Cell C2")).toBeInTheDocument();
    expect(container.querySelectorAll("tbody td")).toHaveLength(2);
  });
});
