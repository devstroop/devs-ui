import type {
  DataGridColumn,
  DataGridColumnFilter,
  DataGridSettings,
  DataGridSortDescriptor,
} from "./DataGridTypes.js";

export const DATA_GRID_DRAG_COL_WIDTH = 32;
export const DATA_GRID_EXPAND_COL_WIDTH = 34;
export const DATA_GRID_SELECT_COL_WIDTH = 36;
export const DATA_GRID_ACTIONS_COL_WIDTH = 120;

export function flattenLeafColumns<T>(cols: DataGridColumn<T>[]): DataGridColumn<T>[] {
  const result: DataGridColumn<T>[] = [];
  for (const col of cols) {
    if (col.children && col.children.length > 0) {
      result.push(...flattenLeafColumns(col.children));
    } else {
      result.push(col);
    }
  }
  return result;
}

export function getMaxColumnDepth<T>(cols: DataGridColumn<T>[]): number {
  let max = 1;
  for (const col of cols) {
    if (col.children && col.children.length > 0) {
      max = Math.max(max, 1 + getMaxColumnDepth(col.children));
    }
  }
  return max;
}

export interface HeaderCellNode<T> {
  col: DataGridColumn<T>;
  colSpan: number;
  rowSpan: number;
  isLeaf: boolean;
}

export function buildHeaderMatrix<T>(
  cols: DataGridColumn<T>[],
  hiddenCols: Set<string>,
): HeaderCellNode<T>[][] {
  const countVisibleLeaves = (c: DataGridColumn<T>): number => {
    if (c.children && c.children.length > 0) {
      return c.children.reduce((acc, child) => acc + countVisibleLeaves(child), 0);
    }
    return hiddenCols.has(c.key) ? 0 : 1;
  };

  const depth = getMaxColumnDepth(cols);
  const rows: HeaderCellNode<T>[][] = Array.from({ length: depth }, () => []);

  const walk = (list: DataGridColumn<T>[], level: number) => {
    for (const col of list) {
      const leafCount = countVisibleLeaves(col);
      if (leafCount === 0) continue;
      if (col.children && col.children.length > 0) {
        rows[level].push({ col, colSpan: leafCount, rowSpan: 1, isLeaf: false });
        walk(col.children, level + 1);
      } else {
        rows[level].push({ col, colSpan: 1, rowSpan: depth - level, isLeaf: true });
      }
    }
  };

  walk(cols, 0);
  return rows;
}

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let raw = value instanceof Date ? value.toISOString() : String(value);
  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const rest = raw.slice(leading.length);
  const firstSignificant = rest.charAt(0);
  let dangerous = raw.startsWith("\t") || raw.startsWith("\r");
  if (firstSignificant === "=" || firstSignificant === "@") {
    dangerous = true;
  } else if (firstSignificant === "+" || firstSignificant === "-") {
    const afterOp = rest.slice(1);
    const isPlainNumber =
      /^\d+(\.\d+)?([eE][+-]?\d+)?$/.test(afterOp) ||
      /^\.\d+([eE][+-]?\d+)?$/.test(afterOp);
    if (!isPlainNumber) dangerous = true;
  }
  if (dangerous) {
    raw = `'${raw}`;
  }
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function formatDataGridCsv<T>(rows: T[], columns: DataGridColumn<T>[]): string {
  const leafCols = flattenLeafColumns(columns);
  const exportCols = leafCols.filter((col) => col.exportable !== false);
  const headerLine = exportCols
    .map((col) => escapeCsvCell(typeof col.header === "string" ? col.header : col.key))
    .join(",");
  const bodyLines = rows.map((row) =>
    exportCols
      .map((col) => {
        const val = col.exportValue
          ? col.exportValue(row)
          : col.filterValue
            ? col.filterValue(row)
            : col.sortValue
              ? col.sortValue(row)
              : (row as Record<string, unknown>)[col.key];
        return escapeCsvCell(val);
      })
      .join(","),
  );
  return [headerLine, ...bodyLines].join("\r\n");
}

export function compareSortValues(a: unknown, b: unknown): number {
  const aNull = a === null || a === undefined || a === "";
  const bNull = b === null || b === undefined || b === "";
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;

  if (typeof a === "number" && typeof b === "number" && !Number.isNaN(a) && !Number.isNaN(b)) {
    return a - b;
  }
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      "button, a, input, select, textarea, label, [role='button'], [role='link'], [role='menuitem'], [contenteditable]:not([contenteditable='false']), [tabindex]:not([tabindex='-1'])",
    ),
  );
}

export function isEditingInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, select, textarea, [contenteditable='true']"));
}


function getRootFontSize(): number {
  if (typeof document !== "undefined" && document.documentElement) {
    const computed =
      typeof getComputedStyle === "function"
        ? getComputedStyle(document.documentElement).fontSize
        : "";
    const parsed = Number.parseFloat(computed);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return 16;
}

export function parseDataGridPx(v?: number | string): number | undefined {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return undefined;
  const m = v.trim().match(/^(\d+(?:\.\d+)?)(px|rem|em)?$/);
  if (!m) return undefined;
  const num = Number.parseFloat(m[1]);
  const unit = m[2] ?? "px";
  if (unit === "rem" || unit === "em") return num * getRootFontSize();
  return num;
}

export function getColumnPinSide<T>(col: DataGridColumn<T>): "left" | "right" | undefined {
  return col.frozen ?? col.pinned;
}

export function areStringArraysEqual(a?: string[], b?: string[]): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

export function areStringRecordsEqual(a?: Record<string, string>, b?: Record<string, string>): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => a[k] === b[k]);
}

export function areNumberRecordsEqual(a?: Record<string, number>, b?: Record<string, number>): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => a[k] === b[k]);
}

export function areStringArrayRecordsEqual(
  a?: Record<string, string[]>,
  b?: Record<string, string[]>,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => areStringArraysEqual(a[k], b[k]));
}

export function areSortsEqual(a?: DataGridSortDescriptor[], b?: DataGridSortDescriptor[]): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((s, i) => s.key === b[i].key && s.dir === b[i].dir);
}

export function areAdvancedFiltersEqual(
  a?: Record<string, DataGridColumnFilter>,
  b?: Record<string, DataGridColumnFilter>,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => {
    const fa = a[k];
    const fb = b[k];
    if (fa === fb) return true;
    if (!fa || !fb) return false;
    return (
      fa.logic === fb.logic &&
      fa.first.operator === fb.first.operator &&
      fa.first.value === fb.first.value &&
      fa.second?.operator === fb.second?.operator &&
      fa.second?.value === fb.second?.value
    );
  });
}

export function areSettingsEqual(a?: DataGridSettings | null, b?: DataGridSettings | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    areSortsEqual(a.sorts, b.sorts) &&
    areStringRecordsEqual(a.colFilters, b.colFilters) &&
    areStringArrayRecordsEqual(a.checkboxFilters, b.checkboxFilters) &&
    areAdvancedFiltersEqual(a.advancedFilters, b.advancedFilters) &&
    areStringArraysEqual(a.columnOrder, b.columnOrder) &&
    areStringArraysEqual(a.hiddenColumns, b.hiddenColumns) &&
    areNumberRecordsEqual(a.colWidths, b.colWidths)
  );
}
