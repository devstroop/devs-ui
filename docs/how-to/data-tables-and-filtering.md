# Data Tables and Filtering

`@devstroop/devs-ui` provides `DataGrid` for sortable, searchable, paginated, and selectable tables, and `DataFilter` (plus `applyDataFilters`) for multi-rule `AND`/`OR` query builders.

## Configure sorting, pagination, and selection in `DataGrid`

Pass typed `rows`, `columns`, and `getRowKey`. Enable built-in features with boolean props (`searchable`, `paginated`, `striped`) and control selection with `selectionMode`, `selectedKeys`, and `onSelectionChange`.

```tsx
import { useState } from "react";
import { Badge, DataGrid, type DataGridColumn } from "@devstroop/devs-ui";

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
}

const COLUMNS: DataGridColumn<Invoice>[] = [
  { key: "id", header: "Invoice", sortable: true, sortValue: (r) => r.id, render: (r) => r.id },
  { key: "customer", header: "Customer", sortable: true, sortValue: (r) => r.customer, render: (r) => r.customer },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    sortable: true,
    sortValue: (r) => r.amount,
    render: (r) => `$${r.amount.toLocaleString()}`,
  },
  {
    key: "status",
    header: "Status",
    sortable: true,
    sortValue: (r) => r.status,
    render: (r) => (
      <Badge severity={r.status === "Paid" ? "success" : r.status === "Pending" ? "warning" : "danger"} shade="lighter" pill>
        {r.status}
      </Badge>
    ),
  },
];

export function InvoiceTable({ rows }: { rows: Invoice[] }) {
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  return (
    <DataGrid
      rows={rows}
      columns={COLUMNS}
      getRowKey={(row) => row.id}
      searchable
      paginated
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      density="compact"
      gridLines="horizontal"
      selectionMode="multiple"
      selectedKeys={selectedKeys}
      onSelectionChange={setSelectedKeys}
      allowRowSelectOnClick
      emptyLabel="No invoices found."
    />
  );
}
```

## Combine `DataFilter` with `DataGrid`

When simple text search is not enough, place `DataFilter` above `DataGrid` and filter the rows with `applyDataFilters(rows, rules, logic)`.

```tsx
import { useMemo, useState } from "react";
import {
  applyDataFilters,
  DataFilter,
  DataGrid,
  Stack,
  type DataFilterField,
  type DataFilterRule,
} from "@devstroop/devs-ui";

const FILTER_FIELDS: DataFilterField[] = [
  { key: "customer", label: "Customer", type: "string" },
  { key: "status", label: "Status", type: "string" },
  { key: "amount", label: "Amount", type: "number" },
];

export function FilterableInvoices({ rows }: { rows: Invoice[] }) {
  const [logic, setLogic] = useState<"and" | "or">("and");
  const [rules, setRules] = useState<DataFilterRule[]>([]);

  const filteredRows = useMemo(
    () => applyDataFilters(rows, rules, logic),
    [rows, rules, logic],
  );

  return (
    <Stack gap={12}>
      <DataFilter
        fields={FILTER_FIELDS}
        logic={logic}
        rules={rules}
        onLogicChange={setLogic}
        onRulesChange={setRules}
      />
      <DataGrid
        rows={filteredRows}
        columns={COLUMNS}
        getRowKey={(row) => row.id}
        paginated
        pageSize={10}
        emptyLabel="No invoices match the active filter rules."
      />
    </Stack>
  );
}
```

## Customize loading, scrolling, and empty states

- **Scrollable viewport**: Pass `maxHeight={420}` (or any CSS length) to keep the header pinned while rows scroll.
- **Loading state**: Pass `loading={isFetching}` while fetching remote data.
- **Custom empty view**: Pass `emptyContent={<EmptyState ... />}` when you want an action button (such as "Clear filters") instead of plain `emptyLabel` text.
- **Column footers**: Add `footer` to any `DataGridColumn` to display totals or summaries at the bottom of the grid.
