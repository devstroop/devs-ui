# Data Components

Tables, grids, filters, lists, trees, schedulers, timelines, and log/markdown viewers (`src/components/data/`).

## `DataGrid<T>`

Feature-rich table with sorting, search, pagination, density, and row selection.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `rows` | `T[]` | **Required.** Data records. |
| `columns` | `DataGridColumn<T>[]` | **Required.** Column definitions (`key`, `header`, `sortable?`, `filterable?`, `width?`, `align?`, `footer?`, `sortValue?`, `render`). |
| `getRowKey` | `(row: T, index: number) => string` | **Required.** Stable unique row key. |
| `header` | `ReactNode` | Optional toolbar header above the grid. |
| `searchable` | `boolean` | Enables built-in search input (`searchPlaceholder?`, `searchFilter?`). |
| `paginated` | `boolean` | Enables built-in `Pager` (`pageSize?`, `pageSizeOptions?`). |
| `density` | `"default" \| "compact"` | Row padding preset. |
| `striped` | `boolean` | Alternating row shading. |
| `gridLines` | `"horizontal" \| "vertical" \| "both" \| "none"` | Cell border style. |
| `maxHeight` | `number \| string` | Enables vertical scroll container with sticky header. |
| `loading` | `boolean` | Shows loading state. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | Enables row selection (`selectedKeys?`, `onSelectionChange?`, `allowRowSelectOnClick?`). |
| `onRowClick` | `(row: T) => void` | Row click handler. |
| `emptyLabel` / `emptyContent` | `string` / `ReactNode` | Fallback when `rows` is empty. |

## `DataFilter` and `applyDataFilters`

| Export | Key props / signature | Notes |
| :--- | :--- | :--- |
| `DataFilter` | `fields: DataFilterField[]`, `logic: LogicalOperator`, `rules: DataFilterRule[]`, `onLogicChange`, `onRulesChange` | Multi-rule `AND`/`OR` filter builder. |
| `applyDataFilters` | `(rows, rules, logic) => rows` | Pure helper to filter an array of objects using `DataFilter` state. |

## Other data components

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Table` | `striped?` (plus `TableHeader`, `TableBody`, `TableRow`, `TableHeaderCell`, `TableCell`) | Semantic HTML table primitives. |
| `DataList<T>` | `items`, `getItemKey`, `renderItem`, `pageSize?`, `columns?`, `gap?`, `emptyLabel?` | Paginated responsive card/item list. |
| `ListBox<T>` | `options`, `value`, `multiple?`, `searchable?`, `searchPlaceholder?`, `maxHeight?`, `renderOption?`, `onChange` | Scrollable single/multi-select list. |
| `PickList<T>` | `source`, `target`, `sourceHeader?`, `targetHeader?`, `searchable?`, `onChange(nextSource, nextTarget)` | Dual-list transfer control. |
| `Pager` | `total`, `page`, `pageSize`, `onPageChange`, `pageSizeOptions?`, `onPageSizeChange?`, `showSummary?` | Standalone pagination bar. |
| `Tree` | `nodes: TreeNode[]`, `selectedId?`, `defaultExpandedIds?`, `onSelect?`, `renderLabel?` | Expandable hierarchical tree. |
| `Scheduler` | `events: SchedulerEvent[]`, `initialDate?`, `view?`, `renderEvent?`, `onSelectEvent?`, `onSelectDate?` | Year, month, week, and day calendar event scheduler. |
| `Pivot<T>` | `data`, `rowField`, `columnField`, `valueField`, `aggregate?`, `allowAggregateSwitch?`, `showRowTotals?`, `showColumnTotals?`, `formatValue?` | Cross-tab aggregation table (`sum`, `avg`, `count`, `min`, `max`) with row/column/grand totals. |
| `Gantt` | `tasks: GanttTask[]`, `onTaskClick?`, `emptyLabel?` | Project timeline bar chart with progress overlays and date axis ticks. |
| `Spreadsheet` | `data: string[][]`, `onChange?`, `readOnly?`, `showFormulaBar?` | Editable grid with formula bar supporting `=SUM`, `=AVG`, `=MIN`, `=MAX`, and cell references. |
| `Timeline` | `items: TimelineItem[]`, `orientation?`, `align?` | Chronological event list. |
| `Markdown` | `content: string` | Renders formatted Markdown content (headings, lists, code blocks, GFM tables). |
| `LogViewer` | Log lines / stream display | Monospace dark-surface log viewer (`.ui-logs`). |
