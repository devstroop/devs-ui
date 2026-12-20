import { useState } from "react";
import { Breadcrumb, Spreadsheet, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const INITIAL_SHEET: string[][] = [
  ["Item", "Qty", "Unit Price", "Total"],
  ["Edge Node", "4", "120", "480"],
  ["Control Plane", "2", "240", "480"],
  ["Bandwidth (TB)", "10", "15", "150"],
  ["Subtotal", "=SUM(B2:B4)", "=AVG(C2:C4)", "=SUM(D2:D4)"],
];

export function SpreadsheetPage() {
  const [sheet, setSheet] = useState<string[][]>(INITIAL_SHEET);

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

      <DemoSection title="Editable Formula Grid" bare>
        <Stack gap={8}>
          <Text variant="caption" muted>
            Supports cell references and =SUM(), =AVG(), =MIN(), =MAX() ranges. Click any cell to
            edit or inspect its formula.
          </Text>
          <Spreadsheet data={sheet} onChange={setSheet} />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
