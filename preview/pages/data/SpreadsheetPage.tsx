import { useState } from "react";
import {
  Breadcrumb,
  Spreadsheet,
  Stack,
  Text,
  type SpreadsheetSheet,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const INITIAL_SHEETS: SpreadsheetSheet[] = [
  {
    id: "q4-budget",
    name: "Q4 Budget",
    frozenRows: 1,
    data: [
      ["Item", "Qty", "Unit Price", "Total", "Tier"],
      ["Edge Node", "4", "120", "=B2*C2", '=IF(D2>=400,"Enterprise","Standard")'],
      ["Control Plane", "2", "240", "=B3*C3", '=IF(D3>=400,"Enterprise","Standard")'],
      ["Bandwidth (TB)", "10", "15", "=B4*C4", '=IF(D4>=400,"Enterprise","Standard")'],
      ["Summary", "=SUM(B2:B4)", "=AVG(C2:C4)", "=SUM(D2:D4)", "=COUNT(B2:B4)"],
    ],
    styles: {
      "0:0": { bold: true, border: "bottom" },
      "0:1": { bold: true, align: "right", border: "bottom" },
      "0:2": { bold: true, align: "right", border: "bottom" },
      "0:3": { bold: true, align: "right", border: "bottom" },
      "0:4": { bold: true, align: "center", border: "bottom" },
      "1:2": { align: "right", format: "currency" },
      "2:2": { align: "right", format: "currency" },
      "3:2": { align: "right", format: "currency" },
      "1:3": { align: "right", format: "currency" },
      "2:3": { align: "right", format: "currency" },
      "3:3": { align: "right", format: "currency" },
      "4:0": { bold: true, border: "top" },
      "4:1": { border: "top", align: "right" },
      "4:2": { border: "top", align: "right", format: "currency" },
      "4:3": { bold: true, align: "right", format: "currency", border: "thick-bottom" },
      "4:4": { border: "top", align: "center" },
    },
  },
  {
    id: "sla-targets",
    name: "SLA Targets",
    data: [
      ["Region", "Uptime", "p95 (ms)", "Status"],
      ["us-east", "0.9995", "28", "Healthy"],
      ["eu-central", "0.9992", "34", "Healthy"],
      ["ap-south", "0.9988", "46", "Healthy"],
    ],
    styles: {
      "0:0": { bold: true },
      "0:1": { bold: true, align: "right" },
      "0:2": { bold: true, align: "right" },
      "0:3": { bold: true },
      "1:1": { align: "right", format: "percent", decimals: 2 },
      "2:1": { align: "right", format: "percent", decimals: 2 },
      "3:1": { align: "right", format: "percent", decimals: 2 },
    },
  },
];

const FORMATTING_INITIAL: SpreadsheetSheet[] = [
  {
    id: "invoice",
    name: "Invoice",
    merges: [{ startRow: 0, startCol: 0, endRow: 0, endCol: 3 }],
    colWidths: { 0: 210, 1: 90, 2: 110, 3: 120 },
    data: [
      ["Q4 Infrastructure Invoice — Enterprise Plan", "", "", ""],
      ["Line Item", "Qty", "Rate", "Amount"],
      [
        "Dedicated regional edge cluster with multi-AZ failover and automated TLS renewal",
        "2",
        "650",
        "=B3*C3",
      ],
      ["Legacy staging node (deprecated)", "1", "180", "=B4*C4"],
      ["Subtotal", "", "", "=SUM(D3:D4)"],
    ],
    styles: {
      "0:0": {
        bold: true,
        align: "center",
        verticalAlign: "middle",
        background: "var(--ui-brand-soft)",
        color: "var(--ui-brand-text)",
        border: "all",
      },
      "1:0": { bold: true, border: "bottom" },
      "1:1": { bold: true, align: "right", border: "bottom" },
      "1:2": { bold: true, align: "right", border: "bottom" },
      "1:3": { bold: true, align: "right", border: "bottom" },
      "2:0": { wrap: true, verticalAlign: "top" },
      "2:1": { align: "right", verticalAlign: "middle" },
      "2:2": { align: "right", format: "currency", verticalAlign: "middle" },
      "2:3": { align: "right", format: "currency", verticalAlign: "middle" },
      "3:0": { strikethrough: true, color: "var(--ui-ink-muted)" },
      "3:1": { align: "right", strikethrough: true },
      "3:2": { align: "right", format: "currency", strikethrough: true },
      "3:3": { align: "right", format: "currency", strikethrough: true },
      "4:0": { bold: true, border: "top" },
      "4:1": { border: "top" },
      "4:2": { border: "top" },
      "4:3": { bold: true, align: "right", format: "currency", border: "thick-bottom" },
    },
  },
];

const FROZEN_LARGE_DATA: string[][] = [
  ["Service", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Total"],
  ...Array.from({ length: 12 }, (_, i) => {
    const row = i + 2;
    return [
      `service-${String(i + 1).padStart(2, "0")}`,
      String(120 + i * 15),
      String(135 + i * 12),
      String(142 + i * 10),
      String(155 + i * 9),
      String(160 + i * 11),
      String(175 + i * 8),
      `=SUM(B${row}:G${row})`,
    ];
  }),
];

export function SpreadsheetPage() {
  const [sheets, setSheets] = useState<SpreadsheetSheet[]>(INITIAL_SHEETS);
  const [formatSheets, setFormatSheets] = useState<SpreadsheetSheet[]>(FORMATTING_INITIAL);
  const [largeData, setLargeData] = useState<string[][]>(FROZEN_LARGE_DATA);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Spreadsheet", icon: "grid_on" },
          ]}
        />
        <Text as="h1" variant="h2">
          Spreadsheet
        </Text>
      </Stack>

      <DemoSection title="Multi-Sheet Workbook with Formulas, Row/Col Ops & Tab Management" bare>
        <Stack gap={8}>
          <Text variant="caption" muted>
            Supports arithmetic (=B2*C2), =SUM(), =AVG(), =COUNT(), =IF(), =ROUND(), =CONCAT(),
            insert/delete rows &amp; columns, full-sheet undo/redo (Ctrl/Cmd+Z), double-click tab
            rename, delete tabs, column resize, sorting, TSV copy/paste, and safe CSV export/import.
          </Text>
          <Spreadsheet
            sheets={sheets}
            onSheetsChange={setSheets}
            showToolbar
            allowSort
            allowRowColOps
            allowAddSheet
            allowManageSheets
            allowCsvExport
            allowCsvImport
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Borders, Text Wrap, Strikethrough, Vertical Align & Merged Cells" bare>
        <Stack gap={8}>
          <Text variant="caption" muted>
            Demonstrates merged header banners, cell borders (all/top/bottom/thick-bottom),
            wrapped multi-line text cells, vertical alignment, strikethrough styling, and decimal
            precision controls (.0 / .00).
          </Text>
          <Spreadsheet
            sheets={formatSheets}
            onSheetsChange={setFormatSheets}
            showToolbar
            showSheetTabs={false}
            allowRowColOps
            allowCsvExport={false}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Frozen Header Row & First Column (Scrollable Grid)" bare>
        <Spreadsheet
          data={largeData}
          onChange={setLargeData}
          frozenRows={1}
          frozenCols={1}
          showToolbar={false}
          style={{ maxHeight: 320, overflow: "auto" }}
        />
      </DemoSection>

      <DemoSection title="Read-Only Audit View" bare>
        <Spreadsheet
          data={[
            ["Metric", "Q1", "Q2", "Total"],
            ["Revenue", "14200", "16800", "=SUM(B2:C2)"],
            ["Expenses", "8900", "9400", "=SUM(B3:C3)"],
            ["Net", "=B2-B3", "=C2-C3", "=D2-D3"],
          ]}
          readOnly
          showFormulaBar={false}
          showToolbar={false}
        />
      </DemoSection>
    </Stack>
  );
}
