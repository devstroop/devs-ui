import { Breadcrumb, Pivot, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SALES_DATA = [
  { region: "North America", quarter: "Q1", revenue: 142000 },
  { region: "North America", quarter: "Q2", revenue: 158000 },
  { region: "North America", quarter: "Q3", revenue: 171500 },
  { region: "Europe", quarter: "Q1", revenue: 98000 },
  { region: "Europe", quarter: "Q2", revenue: 112400 },
  { region: "Europe", quarter: "Q3", revenue: 121000 },
  { region: "APAC", quarter: "Q1", revenue: 76500 },
  { region: "APAC", quarter: "Q2", revenue: 89200 },
  { region: "APAC", quarter: "Q3", revenue: 104800 },
];

export function PivotPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Pivot", icon: "pivot_table_chart" },
          ]}
        />
        <Text as="h1" variant="h2">
          Pivot
        </Text>
      </Stack>

      <DemoSection title="Cross-Tab Revenue Aggregation" bare>
        <Pivot
          data={SALES_DATA}
          rowField="region"
          columnField="quarter"
          valueField="revenue"
          rowHeaderLabel="Region"
          allowAggregateSwitch
          formatValue={(v) => `$${Math.round(v).toLocaleString()}`}
        />
      </DemoSection>
    </Stack>
  );
}
