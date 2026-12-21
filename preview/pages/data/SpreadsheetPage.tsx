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
      "0:0": { bold: true },
      "0:1": { bold: true, align: "right" },
      "0:2": { bold: true, align: "right" },
      "0:3": { bold: true, align: "right" },
      "0:4": { bold: true, align: "center" },
      "1:2": { align: "right", format: "currency" },
      "2:2": { align: "right", format: "currency" },
      "3:2": { align: "right", format: "currency" },
      "1:3": { align: "right", format: "currency" },
      "2:3": { align: "right", format: "currency" },
      "3:3": { align: "right", format: "currency" },
      "4:0": { bold: true },
      "4:3": { bold: true, align: "right", format: "currency" },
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
      "1:1": { align: "right", format: "percent" },
      "2:1": { align: "right", format: "percent" },
      "3:1": { align: "right", format: "percent" },
    },
  },
];

export function SpreadsheetPage() {
  const [sheets, setSheets] = useState<SpreadsheetSheet[]>(INITIAL_SHEETS);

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

      <DemoSection title="Multi-Sheet Workbook with Formulas, Formatting, Merge & CSV" bare>
        <Stack gap={8}>
          <Text variant="caption" muted>
            Supports arithmetic (=B2*C2), =SUM(), =AVG(), =COUNT(), =IF(), =ROUND(), =CONCAT(),
            Shift+click range selection, merge cells, text/fill colors, column sorting, TSV
            copy/paste, undo/redo (Ctrl/Cmd+Z), column resize, and CSV export/import.
          </Text>
          <Spreadsheet
            sheets={sheets}
            onSheetsChange={setSheets}
            showToolbar
            allowSort
            allowAddSheet
            allowCsvExport
            allowCsvImport
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
