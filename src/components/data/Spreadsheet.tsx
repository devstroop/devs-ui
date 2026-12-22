import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Icon } from "../fundamentals/Icon.js";

export type SpreadsheetNumberFormat = "general" | "number" | "currency" | "percent";
export type SpreadsheetBorderStyle = "none" | "all" | "top" | "bottom" | "thick-bottom";
export type SpreadsheetVerticalAlign = "top" | "middle" | "bottom";

export interface SpreadsheetCellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  align?: "left" | "center" | "right";
  verticalAlign?: SpreadsheetVerticalAlign;
  wrap?: boolean;
  border?: SpreadsheetBorderStyle;
  decimals?: number;
  color?: string;
  background?: string;
  format?: SpreadsheetNumberFormat;
}

export interface SpreadsheetMerge {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export interface SpreadsheetSheet {
  id: string;
  name: string;
  data: string[][];
  styles?: Record<string, SpreadsheetCellStyle>;
  merges?: SpreadsheetMerge[];
  colWidths?: Record<number, number>;
  frozenRows?: number;
  frozenCols?: number;
}

interface SheetSnapshot {
  sheetId: string;
  data: string[][];
  styles: Record<string, SpreadsheetCellStyle>;
  merges: SpreadsheetMerge[];
  colWidths: Record<number, number>;
  frozenRows: number;
  frozenCols: number;
}

export interface SpreadsheetProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  data?: string[][];
  onChange?: (nextData: string[][]) => void;
  sheets?: SpreadsheetSheet[];
  activeSheetId?: string;
  onSheetsChange?: (nextSheets: SpreadsheetSheet[]) => void;
  onActiveSheetChange?: (sheetId: string) => void;
  readOnly?: boolean;
  showFormulaBar?: boolean;
  showToolbar?: boolean;
  showColumnHeaders?: boolean;
  showRowHeaders?: boolean;
  showSheetTabs?: boolean;
  frozenRows?: number;
  frozenCols?: number;
  allowAddSheet?: boolean;
  /** Enable renaming (double-click) and deleting worksheet tabs. */
  allowManageSheets?: boolean;
  /** Enable inserting and deleting rows and columns from the toolbar. */
  allowRowColOps?: boolean;
  allowCsvExport?: boolean;
  allowCsvImport?: boolean;
  /** Enable sorting the active column ascending/descending (preserves frozen header rows). */
  allowSort?: boolean;
}

function colIndexToLetter(idx: number): string {
  let n = idx;
  let out = "";
  while (n >= 0) {
    out = String.fromCharCode((n % 26) + 65) + out;
    n = Math.floor(n / 26) - 1;
  }
  return out;
}

function parseCellRef(ref: string): { r: number; c: number } | null {
  const m = /^([A-Z]+)(\d+)$/i.exec(ref.trim());
  if (!m) return null;
  const letters = m[1].toUpperCase();
  let c = 0;
  for (let i = 0; i < letters.length; i += 1) {
    c = c * 26 + (letters.charCodeAt(i) - 64);
  }
  return { r: Number(m[2]) - 1, c: c - 1 };
}

function splitTopLevelArgs(input: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let inQuotes = false;
  let cur = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
    } else if (!inQuotes && ch === "(") {
      depth++;
      cur += ch;
    } else if (!inQuotes && ch === ")") {
      depth--;
      cur += ch;
    } else if (!inQuotes && depth === 0 && ch === ",") {
      args.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== "" || args.length > 0) args.push(cur.trim());
  return args;
}

function collectRangeValues(
  data: string[][],
  rangeExpr: string,
  visited: Set<string>,
): { values: string[]; numbers: number[]; error?: string } {
  const parts = rangeExpr.split(":");
  if (parts.length !== 2) {
    const val = evaluateExpr(data, rangeExpr, visited);
    if (val.startsWith("#")) return { values: [], numbers: [], error: val };
    const n = Number(val);
    return {
      values: val === "" ? [] : [val],
      numbers: val !== "" && Number.isFinite(n) ? [n] : [],
    };
  }
  const start = parseCellRef(parts[0]);
  const end = parseCellRef(parts[1]);
  if (!start || !end) return { values: [], numbers: [], error: "#REF!" };
  const values: string[] = [];
  const numbers: number[] = [];
  for (let r = Math.min(start.r, end.r); r <= Math.max(start.r, end.r); r += 1) {
    for (let c = Math.min(start.c, end.c); c <= Math.max(start.c, end.c); c += 1) {
      const key = `${r}:${c}`;
      if (visited.has(key)) return { values: [], numbers: [], error: "#CYCLE!" };
      const nextVisited = new Set(visited);
      nextVisited.add(key);
      const cellVal = evaluateSpreadsheetFormula(data, data[r]?.[c] ?? "", nextVisited);
      if (cellVal.startsWith("#")) return { values: [], numbers: [], error: cellVal };
      if (cellVal === "") continue;
      values.push(cellVal);
      const num = Number(cellVal);
      if (Number.isFinite(num)) numbers.push(num);
    }
  }
  return { values, numbers };
}

function evaluateArithmetic(expr: string): number | string {
  let pos = 0;
  const skipWs = () => {
    while (pos < expr.length && /\s/.test(expr[pos])) pos++;
  };

  const parseExpression = (): number | string => {
    let left = parseTerm();
    if (typeof left === "string") return left;
    while (true) {
      skipWs();
      const op = expr[pos];
      if (op === "+" || op === "-") {
        pos++;
        const right = parseTerm();
        if (typeof right === "string") return right;
        left = op === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): number | string => {
    let left = parseFactor();
    if (typeof left === "string") return left;
    while (true) {
      skipWs();
      const op = expr[pos];
      if (op === "*" || op === "/") {
        pos++;
        const right = parseFactor();
        if (typeof right === "string") return right;
        if (op === "/") {
          if (right === 0) return "#DIV/0!";
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseFactor = (): number | string => {
    skipWs();
    if (expr[pos] === "+") {
      pos++;
      return parseFactor();
    }
    if (expr[pos] === "-") {
      pos++;
      const val = parseFactor();
      return typeof val === "string" ? val : -val;
    }
    if (expr[pos] === "(") {
      pos++;
      const val = parseExpression();
      skipWs();
      if (expr[pos] !== ")") return "#ERR!";
      pos++;
      return val;
    }
    const start = pos;
    while (pos < expr.length && /[0-9.]/.test(expr[pos])) pos++;
    if (pos === start) return "#ERR!";
    const num = Number(expr.slice(start, pos));
    return Number.isFinite(num) ? num : "#ERR!";
  };

  const result = parseExpression();
  skipWs();
  if (pos < expr.length) return "#ERR!";
  return result;
}

function evaluateCondition(data: string[][], cond: string, visited: Set<string>): boolean {
  const m = /^(.*?)(>=|<=|<>|!=|=|>|<)(.*)$/.exec(cond);
  if (!m) {
    const val = evaluateExpr(data, cond, visited);
    return Boolean(val && val !== "0" && val.toLowerCase() !== "false");
  }
  const lhsRaw = evaluateExpr(data, m[1].trim(), visited);
  const rhsRaw = evaluateExpr(data, m[3].trim(), visited);
  const op = m[2];
  const lhsNum = Number(lhsRaw);
  const rhsNum = Number(rhsRaw);
  const bothNum = lhsRaw !== "" && rhsRaw !== "" && Number.isFinite(lhsNum) && Number.isFinite(rhsNum);
  const a = bothNum ? lhsNum : lhsRaw;
  const b = bothNum ? rhsNum : rhsRaw;
  switch (op) {
    case "=":
      return a === b;
    case "!=":
    case "<>":
      return a !== b;
    case ">":
      return a > b;
    case "<":
      return a < b;
    case ">=":
      return a >= b;
    case "<=":
      return a <= b;
    default:
      return false;
  }
}

function evaluateExpr(data: string[][], expr: string, visited: Set<string>): string {
  const trimmed = expr.trim();
  if (trimmed === "") return "";
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return trimmed.slice(1, -1);
  }

  // Function calls: SUM, AVG, AVERAGE, COUNT, MIN, MAX, IF, ROUND, CONCAT
  const fnMatch = /^([A-Z]+)\((.*)\)$/i.exec(trimmed);
  if (fnMatch) {
    const fn = fnMatch[1].toUpperCase();
    const args = splitTopLevelArgs(fnMatch[2]);

    if (fn === "IF" && args.length >= 2) {
      const truthy = evaluateCondition(data, args[0], visited);
      return evaluateExpr(data, truthy ? args[1] : (args[2] ?? ""), visited);
    }

    if (fn === "CONCAT") {
      return args.map((a) => evaluateExpr(data, a, visited)).join("");
    }

    if (fn === "ROUND" && args.length >= 1) {
      const val = Number(evaluateExpr(data, args[0], visited));
      const digits = args[1] ? Number(evaluateExpr(data, args[1], visited)) : 0;
      if (!Number.isFinite(val) || !Number.isFinite(digits)) return "#VALUE!";
      return String(Number(val.toFixed(Math.max(0, Math.min(10, Math.trunc(digits))))));
    }

    if (["SUM", "AVG", "AVERAGE", "COUNT", "MIN", "MAX"].includes(fn)) {
      const allNums: number[] = [];
      let totalCount = 0;
      for (const arg of args) {
        const res = collectRangeValues(data, arg, visited);
        if (res.error) return res.error;
        allNums.push(...res.numbers);
        totalCount += res.values.length;
      }
      if (fn === "COUNT") return String(totalCount);
      if (allNums.length === 0) return "0";
      if (fn === "SUM") return String(Number(allNums.reduce((a, b) => a + b, 0).toFixed(6)));
      if (fn === "AVG" || fn === "AVERAGE") {
        return String(Number((allNums.reduce((a, b) => a + b, 0) / allNums.length).toFixed(2)));
      }
      if (fn === "MIN") return String(Math.min(...allNums));
      if (fn === "MAX") return String(Math.max(...allNums));
    }
  }

  // Single cell reference e.g. A1
  const singleRef = parseCellRef(trimmed);
  if (singleRef) {
    const key = `${singleRef.r}:${singleRef.c}`;
    if (visited.has(key)) return "#CYCLE!";
    const nextVisited = new Set(visited);
    nextVisited.add(key);
    return evaluateSpreadsheetFormula(data, data[singleRef.r]?.[singleRef.c] ?? "", nextVisited);
  }

  // Pure number
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return trimmed;

  // Arithmetic expression with embedded cell refs e.g. B2*C2 + 10
  let hadError: string | null = null;
  const substituted = trimmed.replace(/\b([A-Z]+\d+)\b/gi, (match) => {
    const ref = parseCellRef(match);
    if (!ref) return match;
    const key = `${ref.r}:${ref.c}`;
    if (visited.has(key)) {
      hadError = "#CYCLE!";
      return "0";
    }
    const nextVisited = new Set(visited);
    nextVisited.add(key);
    const val = evaluateSpreadsheetFormula(data, data[ref.r]?.[ref.c] ?? "", nextVisited);
    if (val.startsWith("#")) {
      hadError = val;
      return "0";
    }
    const n = Number(val);
    return val === "" ? "0" : Number.isFinite(n) ? String(n) : "0";
  });

  if (hadError) return hadError;
  if (/^[0-9+\-*/().\s]+$/.test(substituted)) {
    const res = evaluateArithmetic(substituted);
    if (typeof res === "string") return res;
    return String(Number(res.toFixed(6)));
  }

  return trimmed;
}

export function evaluateSpreadsheetFormula(
  data: string[][],
  raw: string,
  visited = new Set<string>(),
): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("=")) return raw;
  return evaluateExpr(data, trimmed.slice(1), visited);
}

function formatDisplayValue(
  val: string,
  fmt?: SpreadsheetNumberFormat,
  decimals?: number,
): string {
  if (!fmt || fmt === "general" || val === "" || val.startsWith("#")) return val;
  const num = Number(val);
  if (!Number.isFinite(num)) return val;
  const clamped =
    decimals !== undefined ? Math.max(0, Math.min(6, Math.trunc(decimals))) : undefined;
  if (fmt === "number") {
    return num.toLocaleString(
      undefined,
      clamped !== undefined
        ? { minimumFractionDigits: clamped, maximumFractionDigits: clamped }
        : { maximumFractionDigits: 2 },
    );
  }
  if (fmt === "currency") {
    const d = clamped ?? 2;
    return num.toLocaleString(undefined, {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  }
  if (fmt === "percent") {
    const d = clamped ?? 1;
    return `${(num * 100).toFixed(d)}%`;
  }
  return val;
}

function cloneStyles(
  styles: Record<string, SpreadsheetCellStyle>,
): Record<string, SpreadsheetCellStyle> {
  const out: Record<string, SpreadsheetCellStyle> = {};
  for (const [k, v] of Object.entries(styles)) out[k] = { ...v };
  return out;
}

function snapshotSheet(
  sheet: SpreadsheetSheet,
  fallbackFrozenRows: number,
  fallbackFrozenCols: number,
): SheetSnapshot {
  return {
    sheetId: sheet.id,
    data: sheet.data.map((r) => [...r]),
    styles: cloneStyles(sheet.styles ?? {}),
    merges: (sheet.merges ?? []).map((m) => ({ ...m })),
    colWidths: { ...(sheet.colWidths ?? {}) },
    frozenRows: sheet.frozenRows ?? fallbackFrozenRows,
    frozenCols: sheet.frozenCols ?? fallbackFrozenCols,
  };
}

function insertRowInSheet(sheet: SpreadsheetSheet, idx: number): SpreadsheetSheet {
  const colCount = sheet.data.reduce((max, row) => Math.max(max, row.length), 1);
  const nextData = sheet.data.map((r) => [...r]);
  nextData.splice(idx, 0, Array.from({ length: colCount }, () => ""));
  const nextStyles: Record<string, SpreadsheetCellStyle> = {};
  for (const [key, val] of Object.entries(sheet.styles ?? {})) {
    const [rStr, cStr] = key.split(":");
    const r = Number(rStr);
    nextStyles[r >= idx ? `${r + 1}:${cStr}` : key] = { ...val };
  }
  const nextMerges = (sheet.merges ?? []).map((m) => {
    if (m.startRow >= idx) return { ...m, startRow: m.startRow + 1, endRow: m.endRow + 1 };
    if (m.endRow >= idx) return { ...m, endRow: m.endRow + 1 };
    return { ...m };
  });
  return { ...sheet, data: nextData, styles: nextStyles, merges: nextMerges };
}

function deleteRowInSheet(sheet: SpreadsheetSheet, idx: number): SpreadsheetSheet {
  if (sheet.data.length <= 1) return sheet;
  const nextData = sheet.data.filter((_, r) => r !== idx).map((r) => [...r]);
  const nextStyles: Record<string, SpreadsheetCellStyle> = {};
  for (const [key, val] of Object.entries(sheet.styles ?? {})) {
    const [rStr, cStr] = key.split(":");
    const r = Number(rStr);
    if (r === idx) continue;
    nextStyles[r > idx ? `${r - 1}:${cStr}` : key] = { ...val };
  }
  const nextMerges: SpreadsheetMerge[] = [];
  for (const m of sheet.merges ?? []) {
    if (m.endRow < idx) nextMerges.push({ ...m });
    else if (m.startRow > idx) {
      nextMerges.push({ ...m, startRow: m.startRow - 1, endRow: m.endRow - 1 });
    } else if (m.startRow < m.endRow) {
      nextMerges.push({ ...m, endRow: m.endRow - 1 });
    }
  }
  return { ...sheet, data: nextData, styles: nextStyles, merges: nextMerges };
}

function insertColInSheet(sheet: SpreadsheetSheet, idx: number): SpreadsheetSheet {
  const nextData = sheet.data.map((row) => {
    const copy = [...row];
    while (copy.length < idx) copy.push("");
    copy.splice(idx, 0, "");
    return copy;
  });
  const nextStyles: Record<string, SpreadsheetCellStyle> = {};
  for (const [key, val] of Object.entries(sheet.styles ?? {})) {
    const [rStr, cStr] = key.split(":");
    const c = Number(cStr);
    nextStyles[c >= idx ? `${rStr}:${c + 1}` : key] = { ...val };
  }
  const nextColWidths: Record<number, number> = {};
  for (const [cKey, w] of Object.entries(sheet.colWidths ?? {})) {
    const c = Number(cKey);
    nextColWidths[c >= idx ? c + 1 : c] = w;
  }
  const nextMerges = (sheet.merges ?? []).map((m) => {
    if (m.startCol >= idx) return { ...m, startCol: m.startCol + 1, endCol: m.endCol + 1 };
    if (m.endCol >= idx) return { ...m, endCol: m.endCol + 1 };
    return { ...m };
  });
  return { ...sheet, data: nextData, styles: nextStyles, colWidths: nextColWidths, merges: nextMerges };
}

function deleteColInSheet(sheet: SpreadsheetSheet, idx: number): SpreadsheetSheet {
  const colCount = sheet.data.reduce((max, row) => Math.max(max, row.length), 0);
  if (colCount <= 1) return sheet;
  const nextData = sheet.data.map((row) => row.filter((_, c) => c !== idx));
  const nextStyles: Record<string, SpreadsheetCellStyle> = {};
  for (const [key, val] of Object.entries(sheet.styles ?? {})) {
    const [rStr, cStr] = key.split(":");
    const c = Number(cStr);
    if (c === idx) continue;
    nextStyles[c > idx ? `${rStr}:${c - 1}` : key] = { ...val };
  }
  const nextColWidths: Record<number, number> = {};
  for (const [cKey, w] of Object.entries(sheet.colWidths ?? {})) {
    const c = Number(cKey);
    if (c === idx) continue;
    nextColWidths[c > idx ? c - 1 : c] = w;
  }
  const nextMerges: SpreadsheetMerge[] = [];
  for (const m of sheet.merges ?? []) {
    if (m.endCol < idx) nextMerges.push({ ...m });
    else if (m.startCol > idx) {
      nextMerges.push({ ...m, startCol: m.startCol - 1, endCol: m.endCol - 1 });
    } else if (m.startCol < m.endCol) {
      nextMerges.push({ ...m, endCol: m.endCol - 1 });
    }
  }
  return { ...sheet, data: nextData, styles: nextStyles, colWidths: nextColWidths, merges: nextMerges };
}

function escapeCsvCell(value: string): string {
  let raw = value;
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

function toCsv(data: string[][]): string {
  return data
    .map((row) =>
      row
        .map((cell) => escapeCsvCell(evaluateSpreadsheetFormula(data, cell ?? "")))
        .join(","),
    )
    .join("\n");
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cur);
      cur = "";
    } else if (ch === "\n") {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = "";
    } else if (ch !== "\r") {
      cur += ch;
    }
  }
  if (cur !== "" || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export function Spreadsheet({
  data: propData,
  onChange,
  sheets: propSheets,
  activeSheetId: controlledSheetId,
  onSheetsChange,
  onActiveSheetChange,
  readOnly = false,
  showFormulaBar = true,
  showToolbar = true,
  showColumnHeaders = true,
  showRowHeaders = true,
  showSheetTabs,
  frozenRows = 0,
  frozenCols = 0,
  allowAddSheet = false,
  allowManageSheets = false,
  allowRowColOps = true,
  allowCsvExport = true,
  allowCsvImport = false,
  allowSort = true,
  className = "",
  style,
  ...rest
}: SpreadsheetProps) {
  const isMultiSheet = Boolean(propSheets && propSheets.length > 0);
  const [internalSheetId, setInternalSheetId] = useState<string>(
    controlledSheetId ?? propSheets?.[0]?.id ?? "sheet-1",
  );
  const currentSheetId = controlledSheetId ?? internalSheetId;

  const [internalStyles, setInternalStyles] = useState<Record<string, SpreadsheetCellStyle>>({});
  const [internalMerges, setInternalMerges] = useState<SpreadsheetMerge[]>([]);
  const [internalColWidths, setInternalColWidths] = useState<Record<number, number>>({});
  const [internalFrozenRows, setInternalFrozenRows] = useState<number>(frozenRows);
  const [internalFrozenCols, setInternalFrozenCols] = useState<number>(frozenCols);
  const [undoBySheet, setUndoBySheet] = useState<Record<string, SheetSnapshot[]>>({});
  const [redoBySheet, setRedoBySheet] = useState<Record<string, SheetSnapshot[]>>({});
  const [renamingSheetId, setRenamingSheetId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState<string>("");

  useEffect(() => {
    setInternalFrozenRows(frozenRows);
  }, [frozenRows]);

  useEffect(() => {
    setInternalFrozenCols(frozenCols);
  }, [frozenCols]);

  const activeSheet = useMemo<SpreadsheetSheet>(() => {
    if (isMultiSheet && propSheets) {
      return propSheets.find((s) => s.id === currentSheetId) ?? propSheets[0];
    }
    return {
      id: "sheet-1",
      name: "Sheet 1",
      data: propData ?? [[""]],
      styles: internalStyles,
      merges: internalMerges,
      colWidths: internalColWidths,
      frozenRows: internalFrozenRows,
      frozenCols: internalFrozenCols,
    };
  }, [
    isMultiSheet,
    propSheets,
    currentSheetId,
    propData,
    internalStyles,
    internalMerges,
    internalColWidths,
    internalFrozenRows,
    internalFrozenCols,
  ]);

  const data = activeSheet.data;
  const styles = activeSheet.styles ?? internalStyles;
  const merges = activeSheet.merges ?? internalMerges;
  const mergeLookup = useMemo(() => {
    const map = new Map<string, SpreadsheetMerge>();
    for (const m of merges) {
      for (let mr = m.startRow; mr <= m.endRow; mr += 1) {
        for (let mc = m.startCol; mc <= m.endCol; mc += 1) {
          const cellKey = `${mr}:${mc}`;
          if (!map.has(cellKey)) map.set(cellKey, m);
        }
      }
    }
    return map;
  }, [merges]);
  const colWidths = activeSheet.colWidths ?? internalColWidths;
  const effFrozenRows = activeSheet.frozenRows ?? internalFrozenRows;
  const effFrozenCols = activeSheet.frozenCols ?? internalFrozenCols;
  const undoStack = undoBySheet[activeSheet.id] ?? [];
  const redoStack = redoBySheet[activeSheet.id] ?? [];

  const [active, setActive] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [selectionEnd, setSelectionEnd] = useState<{ r: number; c: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resizeCleanupRef = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      resizeCleanupRef.current?.();
    },
    [],
  );

  const rowCount = data.length;
  const colCount = data.reduce((max, row) => Math.max(max, row.length), 0);

  useEffect(() => {
    setActive((prev) => {
      const nextR = rowCount > 0 ? Math.min(prev.r, rowCount - 1) : 0;
      const nextC = colCount > 0 ? Math.min(prev.c, colCount - 1) : 0;
      return nextR === prev.r && nextC === prev.c ? prev : { r: nextR, c: nextC };
    });
  }, [rowCount, colCount]);

  const selectionRect = useMemo(() => {
    const end = selectionEnd ?? active;
    return {
      r1: Math.min(active.r, end.r),
      c1: Math.min(active.c, end.c),
      r2: Math.max(active.r, end.r),
      c2: Math.max(active.c, end.c),
    };
  }, [active, selectionEnd]);

  const pushUndoSnapshot = useCallback(() => {
    const snap = snapshotSheet(activeSheet, effFrozenRows, effFrozenCols);
    setUndoBySheet((prev) => ({
      ...prev,
      [activeSheet.id]: [...(prev[activeSheet.id] ?? []).slice(-24), snap],
    }));
    setRedoBySheet((prev) => ({ ...prev, [activeSheet.id]: [] }));
  }, [activeSheet, effFrozenRows, effFrozenCols]);

  const applySheetSnapshot = useCallback(
    (snap: SheetSnapshot) => {
      if (isMultiSheet && propSheets && onSheetsChange) {
        const targetId = snap.sheetId;
        if (!propSheets.some((s) => s.id === targetId)) return;
        onSheetsChange(
          propSheets.map((s) =>
            s.id === targetId
              ? {
                  ...s,
                  data: snap.data.map((r) => [...r]),
                  styles: cloneStyles(snap.styles),
                  merges: snap.merges.map((m) => ({ ...m })),
                  colWidths: { ...snap.colWidths },
                  frozenRows: snap.frozenRows,
                  frozenCols: snap.frozenCols,
                }
              : s,
          ),
        );
      } else {
        onChange?.(snap.data.map((r) => [...r]));
        setInternalStyles(cloneStyles(snap.styles));
        setInternalMerges(snap.merges.map((m) => ({ ...m })));
        setInternalColWidths({ ...snap.colWidths });
        setInternalFrozenRows(snap.frozenRows);
        setInternalFrozenCols(snap.frozenCols);
      }
    },
    [isMultiSheet, propSheets, onSheetsChange, onChange],
  );

  const commitSheetUpdate = useCallback(
    (updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet, recordUndo = false) => {
      if (readOnly) return;
      if (recordUndo) {
        pushUndoSnapshot();
      }
      if (isMultiSheet && propSheets && onSheetsChange) {
        onSheetsChange(propSheets.map((s) => (s.id === activeSheet.id ? updater(s) : s)));
      } else {
        const updated = updater(activeSheet);
        if (updated.data !== activeSheet.data) onChange?.(updated.data);
        if (updated.styles && updated.styles !== activeSheet.styles) {
          setInternalStyles(updated.styles);
        }
        if (updated.merges && updated.merges !== activeSheet.merges) {
          setInternalMerges(updated.merges);
        }
        if (updated.colWidths && updated.colWidths !== activeSheet.colWidths) {
          setInternalColWidths(updated.colWidths);
        }
        if (updated.frozenRows !== undefined && updated.frozenRows !== activeSheet.frozenRows) {
          setInternalFrozenRows(updated.frozenRows);
        }
        if (updated.frozenCols !== undefined && updated.frozenCols !== activeSheet.frozenCols) {
          setInternalFrozenCols(updated.frozenCols);
        }
      }
    },
    [readOnly, pushUndoSnapshot, isMultiSheet, propSheets, onSheetsChange, activeSheet, onChange],
  );

  const updateCell = useCallback(
    (r: number, c: number, val: string) => {
      if (readOnly || r < 0 || c < 0) return;
      commitSheetUpdate(
        (sheet) => {
          const next = sheet.data.map((row) => [...row]);
          while (next.length <= r) next.push([]);
          while (next[r].length <= c) next[r].push("");
          next[r][c] = val;
          return { ...sheet, data: next };
        },
        true,
      );
    },
    [readOnly, commitSheetUpdate],
  );

  const handleUndo = useCallback(() => {
    if (readOnly || undoStack.length === 0) return;
    const prevSnap = undoStack[undoStack.length - 1];
    const current = snapshotSheet(activeSheet, effFrozenRows, effFrozenCols);
    const sheetId = activeSheet.id;
    setUndoBySheet((map) => ({
      ...map,
      [sheetId]: (map[sheetId] ?? []).slice(0, -1),
    }));
    setRedoBySheet((map) => ({
      ...map,
      [sheetId]: [...(map[sheetId] ?? []), current],
    }));
    applySheetSnapshot(prevSnap);
  }, [readOnly, undoStack, activeSheet, effFrozenRows, effFrozenCols, applySheetSnapshot]);

  const handleRedo = useCallback(() => {
    if (readOnly || redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    const current = snapshotSheet(activeSheet, effFrozenRows, effFrozenCols);
    const sheetId = activeSheet.id;
    setRedoBySheet((map) => ({
      ...map,
      [sheetId]: (map[sheetId] ?? []).slice(0, -1),
    }));
    setUndoBySheet((map) => ({
      ...map,
      [sheetId]: [...(map[sheetId] ?? []), current],
    }));
    applySheetSnapshot(nextSnap);
  }, [readOnly, redoStack, activeSheet, effFrozenRows, effFrozenCols, applySheetSnapshot]);

  const applyStyleToSelection = (patch: Partial<SpreadsheetCellStyle>) => {
    commitSheetUpdate((sheet) => {
      const nextStyles = cloneStyles(sheet.styles ?? {});
      for (let r = selectionRect.r1; r <= selectionRect.r2; r++) {
        for (let c = selectionRect.c1; c <= selectionRect.c2; c++) {
          const key = `${r}:${c}`;
          nextStyles[key] = { ...(nextStyles[key] ?? {}), ...patch };
        }
      }
      return { ...sheet, styles: nextStyles };
    }, true);
  };

  const adjustDecimals = (delta: number) => {
    commitSheetUpdate((sheet) => {
      const nextStyles = cloneStyles(sheet.styles ?? {});
      for (let r = selectionRect.r1; r <= selectionRect.r2; r++) {
        for (let c = selectionRect.c1; c <= selectionRect.c2; c++) {
          const key = `${r}:${c}`;
          const cur = nextStyles[key] ?? {};
          const fmt: SpreadsheetNumberFormat =
            cur.format && cur.format !== "general" ? cur.format : "number";
          const baseDecimals = cur.decimals ?? (fmt === "percent" ? 1 : 2);
          const nextDecimals = Math.max(0, Math.min(6, baseDecimals + delta));
          nextStyles[key] = { ...cur, format: fmt, decimals: nextDecimals };
        }
      }
      return { ...sheet, styles: nextStyles };
    }, true);
  };

  const handleInsertRow = (offset: 0 | 1) => {
    const idx = Math.max(0, Math.min(data.length, active.r + offset));
    commitSheetUpdate((sheet) => insertRowInSheet(sheet, idx), true);
  };

  const handleDeleteRow = () => {
    if (data.length <= 1) return;
    commitSheetUpdate((sheet) => deleteRowInSheet(sheet, active.r), true);
  };

  const handleInsertCol = (offset: 0 | 1) => {
    const idx = Math.max(0, Math.min(colCount, active.c + offset));
    commitSheetUpdate((sheet) => insertColInSheet(sheet, idx), true);
  };

  const handleDeleteCol = () => {
    if (colCount <= 1) return;
    commitSheetUpdate((sheet) => deleteColInSheet(sheet, active.c), true);
  };

  const toggleMergeSelection = () => {
    const { r1, c1, r2, c2 } = selectionRect;
    commitSheetUpdate((sheet) => {
      const current = sheet.merges ?? [];
      const existingIdx = current.findIndex(
        (m) => m.startRow === r1 && m.startCol === c1 && m.endRow === r2 && m.endCol === c2,
      );
      if (existingIdx >= 0) {
        return { ...sheet, merges: current.filter((_, i) => i !== existingIdx) };
      }
      if (r1 === r2 && c1 === c2) return sheet;
      const filtered = current.filter(
        (m) => m.endRow < r1 || m.startRow > r2 || m.endCol < c1 || m.startCol > c2,
      );
      return {
        ...sheet,
        merges: [...filtered, { startRow: r1, startCol: c1, endRow: r2, endCol: c2 }],
      };
    }, true);
  };

  const handleExportCsv = () => {
    const csv = toCsv(data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeSheet.name.toLowerCase().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseCsv(String(reader.result ?? ""));
      if (parsed.length > 0) {
        commitSheetUpdate((sheet) => ({ ...sheet, data: parsed }), true);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSortColumn = (dir: "asc" | "desc") => {
    if (readOnly) return;
    const colIdx = active.c;
    const startRow = Math.min(effFrozenRows, data.length);
    commitSheetUpdate((sheet) => {
      const header = sheet.data.slice(0, startRow).map((r) => [...r]);
      const body = sheet.data.slice(startRow).map((r) => [...r]);
      body.sort((rowA, rowB) => {
        const aVal = evaluateSpreadsheetFormula(sheet.data, rowA[colIdx] ?? "");
        const bVal = evaluateSpreadsheetFormula(sheet.data, rowB[colIdx] ?? "");
        const aNum = Number(aVal);
        const bNum = Number(bVal);
        const bothNum =
          aVal !== "" && bVal !== "" && Number.isFinite(aNum) && Number.isFinite(bNum);
        const cmp = bothNum ? aNum - bNum : aVal.localeCompare(bVal);
        return dir === "asc" ? cmp : -cmp;
      });
      return { ...sheet, data: [...header, ...body] };
    }, true);
  };

  const handleCopyRange = useCallback(() => {
    const lines: string[] = [];
    for (let r = selectionRect.r1; r <= selectionRect.r2; r++) {
      const cols: string[] = [];
      for (let c = selectionRect.c1; c <= selectionRect.c2; c++) {
        cols.push(evaluateSpreadsheetFormula(data, data[r]?.[c] ?? ""));
      }
      lines.push(cols.join("\t"));
    }
    const text = lines.join("\n");
    void navigator.clipboard?.writeText?.(text);
  }, [selectionRect, data]);

  const handlePasteTsv = (
    e: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    r: number,
    c: number,
  ) => {
    if (readOnly) return;
    const text = e.clipboardData?.getData("text/plain");
    if (!text || (!text.includes("\t") && !text.includes("\n"))) return;
    e.preventDefault();
    const pastedRows = text
      .replace(/\r\n/g, "\n")
      .replace(/\n$/, "")
      .split("\n")
      .map((line) => line.split("\t"));
    commitSheetUpdate((sheet) => {
      const next = sheet.data.map((row) => [...row]);
      for (let dr = 0; dr < pastedRows.length; dr++) {
        const tr = r + dr;
        while (next.length <= tr) next.push([]);
        for (let dc = 0; dc < pastedRows[dr].length; dc++) {
          const tc = c + dc;
          while (next[tr].length <= tc) next[tr].push("");
          next[tr][tc] = pastedRows[dr][dc];
        }
      }
      return { ...sheet, data: next };
    }, true);
  };

  const focusCell = (r: number, c: number) => {
    requestAnimationFrame(() => {
      const sheetId =
        typeof CSS !== "undefined" && typeof CSS.escape === "function"
          ? CSS.escape(activeSheet.id)
          : activeSheet.id.replace(/["\\]/g, "\\$&");
      const el = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        `[data-sheet="${sheetId}"][data-cell="${r}:${c}"]`,
      );
      el?.focus();
    });
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    r: number,
    c: number,
  ) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c") {
      if (selectionRect.r1 !== selectionRect.r2 || selectionRect.c1 !== selectionRect.c2) {
        e.preventDefault();
        handleCopyRange();
        return;
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      handleRedo();
      return;
    }
    const isTextarea = e.currentTarget.tagName === "TEXTAREA";
    if (!isTextarea && e.key === "ArrowDown" && r + 1 < rowCount) {
      e.preventDefault();
      setActive({ r: r + 1, c });
      setSelectionEnd(null);
      focusCell(r + 1, c);
    } else if (!isTextarea && e.key === "ArrowUp" && r > 0) {
      e.preventDefault();
      setActive({ r: r - 1, c });
      setSelectionEnd(null);
      focusCell(r - 1, c);
    } else if (
      e.key === "ArrowRight" &&
      e.currentTarget.selectionStart === e.currentTarget.value.length &&
      c + 1 < colCount
    ) {
      e.preventDefault();
      setActive({ r, c: c + 1 });
      setSelectionEnd(null);
      focusCell(r, c + 1);
    } else if (e.key === "ArrowLeft" && e.currentTarget.selectionStart === 0 && c > 0) {
      e.preventDefault();
      setActive({ r, c: c - 1 });
      setSelectionEnd(null);
      focusCell(r, c - 1);
    } else if (e.key === "Tab") {
      e.preventDefault();
      const nextC = e.shiftKey ? Math.max(0, c - 1) : Math.min(colCount - 1, c + 1);
      setActive({ r, c: nextC });
      setSelectionEnd(null);
      focusCell(r, nextC);
    } else if (
      e.key === "Enter" &&
      !styles[`${r}:${c}`]?.wrap &&
      !e.shiftKey &&
      r + 1 < rowCount
    ) {
      e.preventDefault();
      setActive({ r: r + 1, c });
      setSelectionEnd(null);
      focusCell(r + 1, c);
    }
  };

  const startColResize = (e: ReactPointerEvent, colIdx: number) => {
    e.preventDefault();
    e.stopPropagation();
    resizeCleanupRef.current?.();
    const preSnap = snapshotSheet(activeSheet, effFrozenRows, effFrozenCols);
    const sheetId = activeSheet.id;
    let pushedUndo = false;
    const startX = e.clientX;
    const startW = colWidths[colIdx] ?? 110;
    const onMove = (ev: PointerEvent) => {
      const nextW = Math.max(56, Math.min(400, startW + (ev.clientX - startX)));
      if (nextW === startW && !pushedUndo) return;
      if (!pushedUndo) {
        pushedUndo = true;
        setUndoBySheet((prev) => ({
          ...prev,
          [sheetId]: [...(prev[sheetId] ?? []).slice(-24), preSnap],
        }));
        setRedoBySheet((prev) => ({ ...prev, [sheetId]: [] }));
      }
      commitSheetUpdate((sheet) => ({
        ...sheet,
        colWidths: { ...(sheet.colWidths ?? {}), [colIdx]: nextW },
      }));
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      if (resizeCleanupRef.current === cleanup) {
        resizeCleanupRef.current = null;
      }
    };
    resizeCleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  };

  const commitRenameSheet = (sheetId: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed && propSheets && onSheetsChange) {
      onSheetsChange(propSheets.map((s) => (s.id === sheetId ? { ...s, name: trimmed } : s)));
    }
    setRenamingSheetId(null);
    setRenameDraft("");
  };

  const handleDeleteSheet = (sheetId: string) => {
    if (!propSheets || !onSheetsChange || propSheets.length <= 1) return;
    const idx = propSheets.findIndex((s) => s.id === sheetId);
    const nextSheets = propSheets.filter((s) => s.id !== sheetId);
    onSheetsChange(nextSheets);
    setUndoBySheet((prev) => {
      if (!(sheetId in prev)) return prev;
      const next = { ...prev };
      delete next[sheetId];
      return next;
    });
    setRedoBySheet((prev) => {
      if (!(sheetId in prev)) return prev;
      const next = { ...prev };
      delete next[sheetId];
      return next;
    });
    if (sheetId === activeSheet.id) {
      const fallback = nextSheets[Math.max(0, idx - 1)];
      if (fallback) {
        if (controlledSheetId === undefined) setInternalSheetId(fallback.id);
        onActiveSheetChange?.(fallback.id);
      }
    }
  };

  const activeStyle = styles[`${active.r}:${active.c}`] ?? {};
  const activeRaw = data[active.r]?.[active.c] ?? "";
  const activeLabel =
    selectionRect.r1 === selectionRect.r2 && selectionRect.c1 === selectionRect.c2
      ? `${colIndexToLetter(active.c)}${active.r + 1}`
      : `${colIndexToLetter(selectionRect.c1)}${selectionRect.r1 + 1}:${colIndexToLetter(selectionRect.c2)}${selectionRect.r2 + 1}`;

  const renderTabs = showSheetTabs ?? isMultiSheet;

  return (
    <div className={`dx-spreadsheet ${className}`.trim()} style={style} {...rest}>
      {showToolbar && !readOnly ? (
        <div className="dx-spreadsheet__toolbar" role="toolbar" aria-label="Spreadsheet formatting">
          <div className="dx-spreadsheet__toolbar-group">
            <button
              type="button"
              className="dx-spreadsheet__tool-btn"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              aria-label="Undo"
              title="Undo"
            >
              <Icon name="undo" size={15} />
            </button>
            <button
              type="button"
              className="dx-spreadsheet__tool-btn"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              aria-label="Redo"
              title="Redo"
            >
              <Icon name="redo" size={15} />
            </button>
          </div>

          <div className="dx-spreadsheet__toolbar-group">
            <button
              type="button"
              className={`dx-spreadsheet__tool-btn ${activeStyle.bold ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.bold)}
              aria-label="Bold"
              onClick={() => applyStyleToSelection({ bold: !activeStyle.bold })}
            >
              <Icon name="format_bold" size={15} />
            </button>
            <button
              type="button"
              className={`dx-spreadsheet__tool-btn ${activeStyle.italic ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.italic)}
              aria-label="Italic"
              onClick={() => applyStyleToSelection({ italic: !activeStyle.italic })}
            >
              <Icon name="format_italic" size={15} />
            </button>
            <button
              type="button"
              className={`dx-spreadsheet__tool-btn ${activeStyle.underline ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.underline)}
              aria-label="Underline"
              onClick={() => applyStyleToSelection({ underline: !activeStyle.underline })}
            >
              <Icon name="format_underlined" size={15} />
            </button>
            <button
              type="button"
              className={`dx-spreadsheet__tool-btn ${activeStyle.strikethrough ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.strikethrough)}
              aria-label="Strikethrough"
              title="Strikethrough"
              onClick={() => applyStyleToSelection({ strikethrough: !activeStyle.strikethrough })}
            >
              <Icon name="strikethrough_s" size={15} />
            </button>
          </div>

          <div className="dx-spreadsheet__toolbar-group">
            {(["left", "center", "right"] as const).map((al) => (
              <button
                key={al}
                type="button"
                className={`dx-spreadsheet__tool-btn ${activeStyle.align === al ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
                aria-pressed={activeStyle.align === al}
                aria-label={`Align ${al}`}
                onClick={() => applyStyleToSelection({ align: al })}
              >
                <Icon name={`format_align_${al}`} size={15} />
              </button>
            ))}
            {(
              [
                { key: "top", icon: "vertical_align_top", label: "Align top" },
                { key: "middle", icon: "vertical_align_center", label: "Align middle" },
                { key: "bottom", icon: "vertical_align_bottom", label: "Align bottom" },
              ] as const
            ).map(({ key, icon, label }) => (
              <button
                key={key}
                type="button"
                className={`dx-spreadsheet__tool-btn ${activeStyle.verticalAlign === key ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
                aria-pressed={activeStyle.verticalAlign === key}
                aria-label={label}
                title={label}
                onClick={() => applyStyleToSelection({ verticalAlign: key })}
              >
                <Icon name={icon} size={15} />
              </button>
            ))}
            <button
              type="button"
              className={`dx-spreadsheet__tool-btn ${activeStyle.wrap ? "dx-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.wrap)}
              aria-label="Wrap text"
              title="Wrap text"
              onClick={() => applyStyleToSelection({ wrap: !activeStyle.wrap })}
            >
              <Icon name="wrap_text" size={15} />
            </button>
          </div>

          <div className="dx-spreadsheet__toolbar-group">
            <select
              aria-label="Number format"
              className="dx-spreadsheet__format-select"
              value={activeStyle.format ?? "general"}
              onChange={(e) =>
                applyStyleToSelection({ format: e.target.value as SpreadsheetNumberFormat })
              }
            >
              <option value="general">General</option>
              <option value="number">Number</option>
              <option value="currency">Currency ($)</option>
              <option value="percent">Percent (%)</option>
            </select>

            <button
              type="button"
              className="dx-spreadsheet__tool-btn"
              onClick={() => adjustDecimals(-1)}
              aria-label="Decrease decimals"
              title="Decrease decimals"
            >
              <span>.0</span>
            </button>
            <button
              type="button"
              className="dx-spreadsheet__tool-btn"
              onClick={() => adjustDecimals(1)}
              aria-label="Increase decimals"
              title="Increase decimals"
            >
              <span>.00</span>
            </button>

            <select
              aria-label="Borders"
              className="dx-spreadsheet__format-select"
              value={activeStyle.border ?? "none"}
              onChange={(e) =>
                applyStyleToSelection({ border: e.target.value as SpreadsheetBorderStyle })
              }
            >
              <option value="none">Border: Default</option>
              <option value="all">Border: All</option>
              <option value="top">Border: Top</option>
              <option value="bottom">Border: Bottom</option>
              <option value="thick-bottom">Border: Thick Bottom</option>
            </select>

            <select
              aria-label="Text color"
              className="dx-spreadsheet__format-select"
              value={activeStyle.color ?? ""}
              onChange={(e) => applyStyleToSelection({ color: e.target.value || undefined })}
            >
              <option value="">Text: Auto</option>
              <option value="var(--dx-brand-text)">Text: Brand</option>
              <option value="var(--dx-ok-text)">Text: Success</option>
              <option value="var(--dx-warn-text)">Text: Warning</option>
              <option value="var(--dx-err-text)">Text: Danger</option>
            </select>

            <select
              aria-label="Fill color"
              className="dx-spreadsheet__format-select"
              value={activeStyle.background ?? ""}
              onChange={(e) => applyStyleToSelection({ background: e.target.value || undefined })}
            >
              <option value="">Fill: None</option>
              <option value="var(--dx-brand-soft)">Fill: Brand</option>
              <option value="var(--dx-ok-bg)">Fill: Success</option>
              <option value="var(--dx-warn-bg)">Fill: Warning</option>
              <option value="var(--dx-err-bg)">Fill: Danger</option>
            </select>

            <button
              type="button"
              className="dx-spreadsheet__tool-btn"
              onClick={toggleMergeSelection}
              aria-label="Merge cells"
              title="Merge or unmerge selected range"
            >
              <Icon name="cell_merge" size={15} />
            </button>

            {allowSort ? (
              <>
                <button
                  type="button"
                  className="dx-spreadsheet__tool-btn"
                  onClick={() => handleSortColumn("asc")}
                  aria-label="Sort ascending"
                  title="Sort active column ascending"
                >
                  <Icon name="arrow_upward" size={15} />
                </button>
                <button
                  type="button"
                  className="dx-spreadsheet__tool-btn"
                  onClick={() => handleSortColumn("desc")}
                  aria-label="Sort descending"
                  title="Sort active column descending"
                >
                  <Icon name="arrow_downward" size={15} />
                </button>
              </>
            ) : null}
          </div>

          {allowRowColOps ? (
            <div className="dx-spreadsheet__toolbar-group">
              <button
                type="button"
                className="dx-spreadsheet__tool-btn"
                onClick={() => handleInsertRow(0)}
                aria-label="Insert row above"
                title="Insert row above"
              >
                <Icon name="add" size={14} />
                <span>Row ↑</span>
              </button>
              <button
                type="button"
                className="dx-spreadsheet__tool-btn"
                onClick={() => handleInsertRow(1)}
                aria-label="Insert row below"
                title="Insert row below"
              >
                <Icon name="add" size={14} />
                <span>Row ↓</span>
              </button>
              <button
                type="button"
                className="dx-spreadsheet__tool-btn"
                onClick={handleDeleteRow}
                disabled={data.length <= 1}
                aria-label="Delete row"
                title="Delete active row"
              >
                <Icon name="remove" size={14} />
                <span>Row</span>
              </button>
              <button
                type="button"
                className="dx-spreadsheet__tool-btn"
                onClick={() => handleInsertCol(0)}
                aria-label="Insert column left"
                title="Insert column left"
              >
                <Icon name="add" size={14} />
                <span>Col ←</span>
              </button>
              <button
                type="button"
                className="dx-spreadsheet__tool-btn"
                onClick={() => handleInsertCol(1)}
                aria-label="Insert column right"
                title="Insert column right"
              >
                <Icon name="add" size={14} />
                <span>Col →</span>
              </button>
              <button
                type="button"
                className="dx-spreadsheet__tool-btn"
                onClick={handleDeleteCol}
                disabled={colCount <= 1}
                aria-label="Delete column"
                title="Delete active column"
              >
                <Icon name="remove" size={14} />
                <span>Col</span>
              </button>
            </div>
          ) : null}

          {allowCsvExport || allowCsvImport ? (
            <div className="dx-spreadsheet__toolbar-group">
              {allowCsvExport ? (
                <button
                  type="button"
                  className="dx-spreadsheet__tool-btn"
                  onClick={handleExportCsv}
                  aria-label="Export CSV"
                  title="Export CSV"
                >
                  <Icon name="download" size={15} />
                  <span>CSV</span>
                </button>
              ) : null}
              {allowCsvImport ? (
                <>
                  <button
                    type="button"
                    className="dx-spreadsheet__tool-btn"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Import CSV"
                    title="Import CSV"
                  >
                    <Icon name="upload" size={15} />
                    <span>Import</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleImportCsv}
                    hidden
                  />
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {showFormulaBar ? (
        <div className="dx-spreadsheet__formula-bar">
          <span className="dx-spreadsheet__cell-ref">{activeLabel}</span>
          <input
            type="text"
            readOnly={readOnly}
            value={activeRaw}
            onChange={(e) => updateCell(active.r, active.c, e.target.value)}
            aria-label={`Formula for ${activeLabel}`}
            placeholder="Value or =SUM(A1:A3), =IF(B2>10,1,0), =B2*C2"
            className="dx-input dx-spreadsheet__formula-input"
          />
        </div>
      ) : null}

      <div className="dx-table-wrap">
        <table className="dx-spreadsheet__table" role="grid">
          {showColumnHeaders ? (
            <thead>
              <tr>
                {showRowHeaders ? <th className="dx-spreadsheet__corner" /> : null}
                {Array.from({ length: colCount }, (_, c) => (
                  <th
                    key={c}
                    className={`dx-spreadsheet__col-head ${c < effFrozenCols ? "dx-spreadsheet__frozen-col" : ""}`.trim()}
                    style={
                      colWidths[c]
                        ? { width: `${colWidths[c]}px`, minWidth: `${colWidths[c]}px` }
                        : undefined
                    }
                  >
                    <span>{colIndexToLetter(c)}</span>
                    <span
                      role="separator"
                      tabIndex={0}
                      aria-orientation="vertical"
                      aria-valuemin={56}
                      aria-valuemax={400}
                      aria-valuenow={colWidths[c] ?? 110}
                      aria-label={`Resize column ${colIndexToLetter(c)}`}
                      className="dx-spreadsheet__col-resizer"
                      onPointerDown={(e) => startColResize(e, c)}
                      onKeyDown={(e) => {
                        const current = colWidths[c] ?? 110;
                        const step = e.shiftKey ? 32 : 12;
                        let nextW: number | null = null;
                        if (e.key === "ArrowLeft") nextW = Math.max(56, current - step);
                        else if (e.key === "ArrowRight") nextW = Math.min(400, current + step);
                        else if (e.key === "Home") nextW = 56;
                        else if (e.key === "End") nextW = 400;
                        if (nextW === null) return;
                        e.preventDefault();
                        e.stopPropagation();
                        if (nextW === current) return;
                        commitSheetUpdate(
                          (sheet) => ({
                            ...sheet,
                            colWidths: { ...(sheet.colWidths ?? {}), [c]: nextW! },
                          }),
                          true,
                        );
                      }}
                    />
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {data.map((row, r) => (
              <tr key={r} className={r < effFrozenRows ? "dx-spreadsheet__frozen-row" : undefined}>
                {showRowHeaders ? (
                  <th scope="row" className="dx-spreadsheet__row-head">
                    {r + 1}
                  </th>
                ) : null}
                {Array.from({ length: colCount }, (_, c) => {
                  const coveringMerge = mergeLookup.get(`${r}:${c}`);
                  if (
                    coveringMerge &&
                    (coveringMerge.startRow !== r || coveringMerge.startCol !== c)
                  ) {
                    return null;
                  }

                  const isActive = active.r === r && active.c === c;
                  const isInSelection =
                    r >= selectionRect.r1 &&
                    r <= selectionRect.r2 &&
                    c >= selectionRect.c1 &&
                    c <= selectionRect.c2;
                  const rawVal = row[c] ?? "";
                  const cellStyle = styles[`${r}:${c}`];
                  const evaluated = evaluateSpreadsheetFormula(data, rawVal);
                  const displayVal = isActive
                    ? rawVal
                    : formatDisplayValue(evaluated, cellStyle?.format, cellStyle?.decimals);

                  const decorations = [
                    cellStyle?.underline ? "underline" : "",
                    cellStyle?.strikethrough ? "line-through" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  const inlineInputStyle: CSSProperties = {
                    fontWeight: cellStyle?.bold ? 700 : undefined,
                    fontStyle: cellStyle?.italic ? "italic" : undefined,
                    textDecoration: decorations || undefined,
                    textAlign: cellStyle?.align,
                    color: cellStyle?.color,
                    background: cellStyle?.background,
                  };

                  const borderClass =
                    cellStyle?.border && cellStyle.border !== "none"
                      ? `dx-spreadsheet__cell--border-${cellStyle.border}`
                      : "";
                  const vAlignClass = cellStyle?.verticalAlign
                    ? `dx-spreadsheet__cell--v-${cellStyle.verticalAlign}`
                    : "";

                  return (
                    <td
                      key={c}
                      rowSpan={
                        coveringMerge ? coveringMerge.endRow - coveringMerge.startRow + 1 : undefined
                      }
                      colSpan={
                        coveringMerge ? coveringMerge.endCol - coveringMerge.startCol + 1 : undefined
                      }
                      className={`dx-spreadsheet__cell ${
                        isActive ? "dx-spreadsheet__cell--active" : ""
                      } ${isInSelection && !isActive ? "dx-spreadsheet__cell--selected" : ""} ${
                        c < effFrozenCols ? "dx-spreadsheet__frozen-col" : ""
                      } ${borderClass} ${vAlignClass}`.trim()}
                      style={
                        colWidths[c]
                          ? { width: `${colWidths[c]}px`, minWidth: `${colWidths[c]}px` }
                          : undefined
                      }
                      onMouseDown={(e) => {
                        if (e.shiftKey) {
                          e.preventDefault();
                          setSelectionEnd({ r, c });
                        } else {
                          setActive({ r, c });
                          setSelectionEnd(null);
                        }
                      }}
                    >
                      {cellStyle?.wrap ? (
                        <textarea
                          readOnly={readOnly}
                          rows={2}
                          value={displayVal}
                          onFocus={() => setActive({ r, c })}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, r, c)}
                          onPaste={(e) => handlePasteTsv(e, r, c)}
                          data-sheet={activeSheet.id}
                          data-cell={`${r}:${c}`}
                          aria-label={`Cell ${colIndexToLetter(c)}${r + 1}`}
                          className="dx-spreadsheet__input dx-spreadsheet__input--wrap"
                          style={inlineInputStyle}
                        />
                      ) : (
                        <input
                          type="text"
                          readOnly={readOnly}
                          value={displayVal}
                          onFocus={() => setActive({ r, c })}
                          onChange={(e) => updateCell(r, c, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, r, c)}
                          onPaste={(e) => handlePasteTsv(e, r, c)}
                          data-sheet={activeSheet.id}
                          data-cell={`${r}:${c}`}
                          aria-label={`Cell ${colIndexToLetter(c)}${r + 1}`}
                          className="dx-spreadsheet__input"
                          style={inlineInputStyle}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {renderTabs && propSheets ? (
        <div className="dx-spreadsheet__tabs" role="tablist" aria-label="Worksheet tabs">
          {propSheets.map((s) => {
            const isSelected = s.id === activeSheet.id;
            const isRenaming = renamingSheetId === s.id;
            return (
              <div
                key={s.id}
                className={`dx-spreadsheet__tab-wrap ${isSelected ? "dx-spreadsheet__tab-wrap--active" : ""}`.trim()}
              >
                {isRenaming ? (
                  <input
                    type="text"
                    autoFocus
                    aria-label={`Rename ${s.name}`}
                    className="dx-spreadsheet__tab-input"
                    value={renameDraft}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    onBlur={() => commitRenameSheet(s.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitRenameSheet(s.id);
                      } else if (e.key === "Escape") {
                        setRenamingSheetId(null);
                        setRenameDraft("");
                      }
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`dx-spreadsheet__tab ${isSelected ? "dx-spreadsheet__tab--active" : ""}`.trim()}
                    onClick={() => {
                      if (controlledSheetId === undefined) setInternalSheetId(s.id);
                      onActiveSheetChange?.(s.id);
                      setActive({ r: 0, c: 0 });
                      setSelectionEnd(null);
                    }}
                    onDoubleClick={() => {
                      if (allowManageSheets && onSheetsChange && !readOnly) {
                        setRenamingSheetId(s.id);
                        setRenameDraft(s.name);
                      }
                    }}
                  >
                    {s.name}
                  </button>
                )}
                {allowManageSheets && onSheetsChange && !readOnly && propSheets.length > 1 ? (
                  <button
                    type="button"
                    className="dx-spreadsheet__tab-close"
                    aria-label={`Delete ${s.name}`}
                    title={`Delete ${s.name}`}
                    onClick={() => handleDeleteSheet(s.id)}
                  >
                    <Icon name="close" size={12} />
                  </button>
                ) : null}
              </div>
            );
          })}
          {allowAddSheet && onSheetsChange ? (
            <button
              type="button"
              className="dx-spreadsheet__tab dx-spreadsheet__tab--add"
              aria-label="Add sheet"
              onClick={() => {
                let n = propSheets.length + 1;
                while (propSheets.some((s) => s.id === `sheet-${n}`)) n++;
                const nextId = `sheet-${n}`;
                const nextSheet: SpreadsheetSheet = {
                  id: nextId,
                  name: `Sheet ${n}`,
                  data: Array.from({ length: 5 }, () => Array.from({ length: 4 }, () => "")),
                };
                onSheetsChange([...propSheets, nextSheet]);
                if (controlledSheetId === undefined) setInternalSheetId(nextId);
                onActiveSheetChange?.(nextId);
              }}
            >
              <Icon name="add" size={14} />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
