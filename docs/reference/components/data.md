# Data Components

Tables, grids, filters, lists, trees, schedulers, Gantt charts, pivot tables, spreadsheets, timelines, and log/markdown viewers (`src/components/data/`).

## `DataGrid<T>`

Enterprise data grid with sorting, multi-column sort indices, header-popover column filtering (`advanced`, `simple`, & `checkboxList`), pagination, density, striped rows, gridlines, selection, column resize/reorder/picker, frozen/pinned columns, composite banded column headers, row drag-reorder, expandable detail rows, grouping, inline/in-cell editing, virtualization, CSV export, settings persistence, remote data binding (`totalCount` / `onLoadData`), and keyboard cell navigation.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `rows` | `T[]` | **Required.** Data records. |
| `columns` | `DataGridColumn<T>[]` | **Required.** Column definitions (`key`, `header`, `children?` for banded headers, `frozen?` / `pinned?`, `filterMode?: "advanced" \| "simple" \| "checkboxList"`, `sortable?`, `filterable?`, `exportable?`, `editable?`, `width?`, `align?`, `footer?`, `render`). |
| `getRowKey` | `(row: T, index: number) => string` | **Required.** Stable unique row key. |
| `header` | `ReactNode` | Optional toolbar header above the grid (e.g. external search or actions). |
| `paginated` | `boolean` | Enables built-in `Pager` (`pageSize?`, `pageSizeOptions?`). |
| `density` | `"default" \| "compact"` | Row padding preset. |
| `striped` | `boolean` | Alternating row shading. |
| `gridLines` | `"horizontal" \| "vertical" \| "both" \| "none"` | Cell border style. |
| `maxHeight` | `number \| string` | Enables vertical scroll container with sticky header. |
| `loading` | `boolean` | Shows loading state. |
| `selectionMode` | `"none" \| "single" \| "multiple"` | Enables row selection (`selectedKeys?`, `onSelectionChange?`, `allowRowSelectOnClick?`). |
| `editMode` | `"row" \| "cell"` | Inline row editing or direct in-cell editing (`onRowSave?`, `onCellEdit?`). |
| `allowRowReorder` | `boolean` | Drag-to-reorder rows (`onRowReorder?`). |
| `showMultiColumnSortingIndex` | `boolean` | Displays sort priority badges when multi-sorting. |
| `expandAllGroups` / `expandAllRows` | `boolean` | Controls initial/default expansion of groups or detail rows. |
| `settings` / `onSettingsChange` | `DataGridSettings` | Save/restore sort, filter, page, column order, widths, and visibility. |
| `onRowClick` / `onRowDoubleClick` / `onCellClick` / `onCellContextMenu` | Event handlers | Row and cell interaction callbacks. |
| `emptyLabel` / `emptyContent` | `string` / `ReactNode` | Fallback when `rows` is empty. |

## `DataFilter` and `applyDataFilters`

| Export | Key props / signature | Notes |
| :--- | :--- | :--- |
| `DataFilter` | `fields`, `logic`, `rules`, `onLogicChange`, `onRulesChange`, `filterCaseSensitivity?`, `uniqueFilters?`, `filterDateFormat?`, `showClearButton?`, `autoApply?`, `onApply?`, localized label/operator/ARIA props | Nested `AND`/`OR` filter builder with enum `options`, `in`/`notIn` multi-value editors, and manual or auto apply. |
| `applyDataFilters` | `(rows, rules, logic, options?) => rows` | Pure helper supporting nested groups, `in`/`notIn`, and case-sensitivity options. |

## Other data components

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Table` | `striped?`, `gridLines?`, `density?`, `stickyHeader?`, `maxHeight?` (plus `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHeaderCell`, `TableCell`) | Semantic HTML table primitives. |
| `DataList<T>` | `items`, `getItemKey`, `renderItem`, `wrapItems?`, `minItemWidth?`, `pagerPosition?`, `pageSize?`, `pageSizeOptions?`, `loadData?`, `isLoading?`, `totalCount?`, `columns?`, `gap?`, `emptyLabel?`, `emptyTemplate?`, `showEmptyMessage?`, `allowVirtualization?` | Paginated responsive card/item list with auto-fill wrapping, async `loadData`, and virtualization. |
| `ListBox<T>` | `options`, `value`, `multiple?`, `readOnly?`, `size?`, `searchable?`, `filterOperator?`, `filterCaseSensitivity?`, `loadData?`, `isLoading?`, `allowVirtualization?`, `emptyText?`, `emptyTemplate?`, `renderOption?`, `onChange` | Scrollable single/multi-select list with async load and virtualization. |
| `PickList<T>` | `source`, `target`, `multiple?`, `allowSelectAll?`, `allowMoveAll?`, `allowMoveAllSourceToTarget?`, `allowMoveAllTargetToSource?`, `moveFilteredItemsOnlyOnMoveAll?`, `orientation?`, `showHeader?`, `sourceTemplate?`, `targetTemplate?`, `emptyTemplate?`, `onMove?`, `buttonVariant?`/`buttonSeverity?`/`buttonSize?`, `onChange` | Dual-list transfer control with horizontal/vertical layouts, templates, and button customization. |
| `Pager` | `total`, `page`, `pageSize`, `onPageChange`, `horizontalAlign?`, `density?`, `size?`, `alwaysVisible?`, `pageNumbersCount?`, `allowReload?`, `onReload?`, `pagingSummaryFormat?`, `pagingSummaryTemplate?`, `pageSizeText?`, localized titles/ARIA labels | Standalone pagination bar. |
| `Tree` | `nodes: TreeNode[]`, `selectedId?`, `allowCheckChildren?`, `allowCheckParents?`, `singleExpand?`, `draggable?`, `onDrop?`, `searchable?`, `filterText?`, `onCollapse?`, `onNodeContextMenu?`, `ariaLabel?` | Expandable hierarchical tree with tri-state cascade checkboxes, drag-and-drop, WAI-ARIA keyboard navigation, built-in search, and string icon shorthand. |
| `Scheduler` | `events`, `resources?`, `views?`, `multiDayCount?`, `date?`, `onDateChange?`, `view?` (`"day" \| "multiDay" \| "week" \| "month" \| "year" \| "agenda" \| "timeline"`), `allowMove?`, `onEventMove?`, `allowResize?`, `onEventResize?`, `onSlotSelect?`, `onMoreSelect?`, `eventRender?`, `slotRender?`, `loadData?`, `showHeader?`, `todayText?`/`prevText?`/`nextText?` | Calendar scheduler with all-day strip, drag-to-move/resize, multi-day, resource timeline, agenda view, and overflow popovers. |
| `Pivot<T>` | `data`, `rowField?`/`rowFields?`, `columnField?`/`columnFields?`, `valueField?`/`aggregates?`, `allowAggregateSwitch?`, `allowFieldsPicking?`, `allowSorting?`, `allowFiltering?`, `topN?`, `othersText?`, `gridLines?`, `striped?`, `loading?`, `emptyTemplate?`, `loadData?` | Multi-level cross-tab aggregation table with drill-down, interactive fields picker, sorting, filtering, and Top-N grouping. |
| `Gantt` | `tasks`, `dependencies?` (`FS`/`SS`/`FF`/`SF`), `markers?`, `columns?`, `zoomLevel?`, `searchable?`, `allowEdit?`, `onTaskUpdate?`, `showToolbar?`, `showTodayLine?`, `showWeekends?`, `showBaselines?`, `showCriticalPath?`, `allowMove?`, `onTaskMove?`, `allowResize?`, `onTaskResize?`, `leftPaneWidth?` | Hierarchical Gantt chart with parent rollups, SVG dependency connectors, critical path, baselines, task filtering, inline editing, and resizable split pane. |
| `Spreadsheet` | `data?` / `sheets?`, `activeSheetId?`, `onSheetsChange?`, `showToolbar?`, `showFormulaBar?`, `showSheetTabs?`, `frozenRows?`, `frozenCols?`, `allowSort?`, `allowAddSheet?`, `allowCsvExport?`, `allowCsvImport?`, `readOnly?` | Multi-sheet workbook with formatting & color toolbar, merges, column sort, TSV copy/paste, undo/redo, CSV export/import, and formula engine (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`, `IF`, `ROUND`, `CONCAT`, arithmetic). |
| `Timeline` | `items` (with `opposite?` & string `icon?`), `orientation?`, `align?`, `linePosition?`, `reverse?`, `pointVariant?`, `pointSize?`, `pointShadow?` | Chronological event list with opposite-side content and customizable point styles. |
| `Markdown` | `content?` / `text?`, `autoLinkHeadings?`, `autoLinkHeadingDepth?` | Renders GFM Markdown (headings with optional `#` anchors, strikethrough, horizontal rules, images, task lists, nested lists, code blocks, tables). |
| `LogViewer` | Log lines / stream display | Monospace dark-surface log viewer (`.dx-logs`). |
