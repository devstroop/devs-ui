import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import type {
  DataGridColumnFilter,
  DataGridFilterCondition,
  DataGridFilterOperator,
} from "./DataGridFilterPopover.js";

export type {
  DataGridColumnFilter,
  DataGridFilterCondition,
  DataGridFilterOperator,
};

export type DataGridSortValue = string | number | boolean | Date | null | undefined;

export interface DataGridSortDescriptor {
  key: string;
  dir: "asc" | "desc";
}

export type DataGridFilterMode = "simple" | "checkboxList" | "advanced";
export type DataGridEditMode = "row" | "cell";

export interface DataGridSettings {
  sorts?: DataGridSortDescriptor[];
  colFilters?: Record<string, string>;
  checkboxFilters?: Record<string, string[]>;
  advancedFilters?: Record<string, DataGridColumnFilter>;
  page?: number;
  pageSize?: number;
  columnOrder?: string[];
  hiddenColumns?: string[];
  colWidths?: Record<string, number>;
}

export interface DataGridLoadDataArgs {
  page: number;
  pageSize: number;
  skip: number;
  sorts: DataGridSortDescriptor[];
  colFilters: Record<string, string>;
  checkboxFilters: Record<string, string[]>;
  advancedFilters: Record<string, DataGridColumnFilter>;
}

export interface DataGridColumn<T> {
  key: string;
  header: ReactNode;
  headerTooltip?: string;
  sortable?: boolean;
  filterable?: boolean;
  filterMode?: DataGridFilterMode;
  filterLabel?: string;
  filterValue?: (row: T) => string;
  filterRender?: (value: string, onChange: (value: string) => void) => ReactNode;
  visible?: boolean;
  resizable?: boolean;
  pinned?: "left" | "right";
  /** Alias for `pinned` ("left" | "right"). */
  frozen?: "left" | "right";
  /** Nested child columns for composite/banded headers. */
  children?: DataGridColumn<T>[];
  exportable?: boolean;
  exportValue?: (row: T) => string | number | boolean | Date | null | undefined;
  editable?: boolean;
  renderEdit?: (row: T, value: unknown, onChange: (value: unknown) => void) => ReactNode;
  width?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
  footer?: ReactNode;
  sortValue?: (row: T) => DataGridSortValue;
  render?: (row: T) => ReactNode;
}

export interface DataGridProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  rows: T[];
  columns: DataGridColumn<T>[];
  getRowKey: (row: T, index: number) => string;
  /** Optional total row count for server-side / remote data binding via `onLoadData`. */
  totalCount?: number;
  /** Optional callback fired when paging, sorting, or filtering changes in remote mode. */
  onLoadData?: (args: DataGridLoadDataArgs) => void;
  header?: ReactNode;
  paginated?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  density?: "default" | "compact";
  striped?: boolean;
  gridLines?: "horizontal" | "vertical" | "both" | "none";
  maxHeight?: number | string;
  loading?: boolean;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  allowRowSelectOnClick?: boolean;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  onCellClick?: (row: T, column: DataGridColumn<T>, rowIndex: number, colIndex: number) => void;
  onCellContextMenu?: (
    row: T,
    column: DataGridColumn<T>,
    event: MouseEvent<HTMLTableCellElement>,
  ) => void;
  allowColumnResize?: boolean;
  onColumnResize?: (columnKey: string, width: number) => void;
  allowColumnReorder?: boolean;
  onColumnOrderChange?: (columnKeys: string[]) => void;
  allowColumnPicking?: boolean;
  allowMultiColumnSorting?: boolean;
  showMultiColumnSortingIndex?: boolean;
  filterMode?: DataGridFilterMode;
  allowRowReorder?: boolean;
  onRowReorder?: (fromIndex: number, toIndex: number, reorderedRows: T[]) => void;
  expandable?: boolean;
  renderExpandedRow?: (row: T) => ReactNode;
  expandedKeys?: string[];
  onExpandedKeysChange?: (keys: string[]) => void;
  expandAllRows?: boolean;
  groupBy?: string;
  renderGroupHeader?: (groupKey: string, groupRows: T[]) => ReactNode;
  expandAllGroups?: boolean;
  editable?: boolean;
  editMode?: DataGridEditMode;
  onRowSave?: (row: T, updatedValues: Record<string, unknown>) => void;
  onRowCancel?: (row: T) => void;
  settings?: DataGridSettings;
  onSettingsChange?: (settings: DataGridSettings) => void;
  virtualize?: boolean;
  rowHeight?: number;
  overscan?: number;
  exportable?: boolean;
  exportFilename?: string;
  exportLabel?: string;
  onExportCsv?: (csv: string, rows: T[]) => void;
  emptyLabel?: string;
  emptyContent?: ReactNode;
  ariaLabel?: string;
}
