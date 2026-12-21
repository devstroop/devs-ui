import { Breadcrumb, Pivot, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SALES_DATA = [
  { region: "North America", country: "USA", channel: "Direct", quarter: "Q1", revenue: 142000, orders: 48 },
  { region: "North America", country: "USA", channel: "Direct", quarter: "Q2", revenue: 158000, orders: 54 },
  { region: "North America", country: "USA", channel: "Partner", quarter: "Q1", revenue: 64000, orders: 22 },
  { region: "North America", country: "Canada", channel: "Direct", quarter: "Q1", revenue: 49000, orders: 19 },
  { region: "North America", country: "Canada", channel: "Partner", quarter: "Q2", revenue: 56000, orders: 21 },
  { region: "Europe", country: "Germany", channel: "Direct", quarter: "Q1", revenue: 98000, orders: 36 },
  { region: "Europe", country: "Germany", channel: "Partner", quarter: "Q2", revenue: 112400, orders: 41 },
  { region: "Europe", country: "UK", channel: "Direct", quarter: "Q1", revenue: 84000, orders: 31 },
  { region: "Europe", country: "UK", channel: "Partner", quarter: "Q2", revenue: 91500, orders: 33 },
  { region: "APAC", country: "Japan", channel: "Direct", quarter: "Q1", revenue: 76500, orders: 27 },
  { region: "APAC", country: "Japan", channel: "Partner", quarter: "Q2", revenue: 89200, orders: 32 },
  { region: "APAC", country: "India", channel: "Direct", quarter: "Q1", revenue: 62000, orders: 29 },
  { region: "APAC", country: "India", channel: "Partner", quarter: "Q2", revenue: 74500, orders: 35 },
  { region: "LATAM", country: "Brazil", channel: "Direct", quarter: "Q1", revenue: 38000, orders: 15 },
  { region: "LATAM", country: "Brazil", channel: "Partner", quarter: "Q2", revenue: 42000, orders: 17 },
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

      <DemoSection title="Multi-Level Drill-Down, Fields Picker, Sorting & Filtering" bare>
        <Stack gap={8}>
          <Text variant="caption" muted>
            Row totals, column totals, and grand totals dynamically reflect the active search filter.
          </Text>
          <Pivot
            data={SALES_DATA}
            rowFields={["region", "country"]}
            columnFields={["quarter", "channel"]}
            aggregates={[
              {
                field: "revenue",
                aggregate: "sum",
                label: "Revenue",
                formatValue: (v) => `$${Math.round(v).toLocaleString()}`,
              },
              {
                field: "orders",
                aggregate: "sum",
                label: "Orders",
                formatValue: (v) => String(Math.round(v)),
              },
            ]}
            allowFieldsPicking
            allowAggregateSwitch
            allowSorting
            allowFiltering
            gridLines="both"
            striped
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Aggregate Switcher & Horizontal Grid Lines" bare>
        <Pivot
          data={SALES_DATA}
          rowField="region"
          columnField="channel"
          valueField="revenue"
          allowAggregateSwitch
          allowSorting
          gridLines="horizontal"
          formatValue={(v) => `$${Math.round(v).toLocaleString()}`}
        />
      </DemoSection>

      <DemoSection title="Top-N Grouping with Others Bucket" bare>
        <Pivot
          data={SALES_DATA}
          rowField="region"
          columnField="quarter"
          valueField="revenue"
          rowHeaderLabel="Top 2 Regions"
          topN={2}
          othersText="Other Regions"
          formatValue={(v) => `$${Math.round(v).toLocaleString()}`}
        />
      </DemoSection>

      <DemoSection title="Empty State" bare>
        <Pivot
          data={[]}
          rowField="region"
          columnField="quarter"
          valueField="revenue"
          emptyLabel="No sales records match this period"
        />
      </DemoSection>
    </Stack>
  );
}
