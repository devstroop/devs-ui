import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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

    // Switch to Summary sheet
    fireEvent.click(screen.getByRole("tab", { name: "Summary" }));
    expect(screen.getAllByDisplayValue("Total").length).toBeGreaterThan(0);

    // Click Bold toolbar button
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onSheetsChange).toHaveBeenCalled();

    // Sort ascending & color selects exist
    expect(screen.getByRole("button", { name: "Sort ascending" })).toBeTruthy();
    expect(screen.getByLabelText("Text color")).toBeTruthy();
    expect(screen.getByLabelText("Fill color")).toBeTruthy();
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
});
