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

export interface SpreadsheetCellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: "left" | "center" | "right";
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

function formatDisplayValue(val: string, fmt?: SpreadsheetNumberFormat): string {
  if (!fmt || fmt === "general" || val === "" || val.startsWith("#")) return val;
  const num = Number(val);
  if (!Number.isFinite(num)) return val;
  if (fmt === "number") return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (fmt === "currency") {
    return num.toLocaleString(undefined, { style: "currency", currency: "USD" });
  }
  if (fmt === "percent") return `${(num * 100).toFixed(1)}%`;
  return val;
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
  const [undoStack, setUndoStack] = useState<string[][][]>([]);
  const [redoStack, setRedoStack] = useState<string[][][]>([]);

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
      frozenRows,
      frozenCols,
    };
  }, [
    isMultiSheet,
    propSheets,
    currentSheetId,
    propData,
    internalStyles,
    internalMerges,
    internalColWidths,
    frozenRows,
    frozenCols,
  ]);

  const data = activeSheet.data;
  const styles = activeSheet.styles ?? internalStyles;
  const merges = activeSheet.merges ?? internalMerges;
  const colWidths = activeSheet.colWidths ?? internalColWidths;
  const effFrozenRows = activeSheet.frozenRows ?? frozenRows;
  const effFrozenCols = activeSheet.frozenCols ?? frozenCols;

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

  const commitSheetUpdate = useCallback(
    (updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet, recordUndo = false) => {
      if (readOnly) return;
      if (recordUndo) {
        setUndoStack((prev) => [...prev.slice(-24), data.map((r) => [...r])]);
        setRedoStack([]);
      }
      if (isMultiSheet && propSheets && onSheetsChange) {
        onSheetsChange(propSheets.map((s) => (s.id === activeSheet.id ? updater(s) : s)));
      } else {
        const updated = updater(activeSheet);
        if (updated.data !== activeSheet.data) onChange?.(updated.data);
        if (updated.styles && updated.styles !== activeSheet.styles) setInternalStyles(updated.styles);
        if (updated.merges && updated.merges !== activeSheet.merges) setInternalMerges(updated.merges);
        if (updated.colWidths && updated.colWidths !== activeSheet.colWidths) {
          setInternalColWidths(updated.colWidths);
        }
      }
    },
    [readOnly, data, isMultiSheet, propSheets, onSheetsChange, activeSheet, onChange],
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
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, data.map((r) => [...r])]);
    commitSheetUpdate((sheet) => ({ ...sheet, data: prev }), false);
  }, [readOnly, undoStack, data, commitSheetUpdate]);

  const handleRedo = useCallback(() => {
    if (readOnly || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, data.map((r) => [...r])]);
    commitSheetUpdate((sheet) => ({ ...sheet, data: next }), false);
  }, [readOnly, redoStack, data, commitSheetUpdate]);

  const applyStyleToSelection = (patch: Partial<SpreadsheetCellStyle>) => {
    commitSheetUpdate((sheet) => {
      const nextStyles = { ...(sheet.styles ?? {}) };
      for (let r = selectionRect.r1; r <= selectionRect.r2; r++) {
        for (let c = selectionRect.c1; c <= selectionRect.c2; c++) {
          const key = `${r}:${c}`;
          nextStyles[key] = { ...(nextStyles[key] ?? {}), ...patch };
        }
      }
      return { ...sheet, styles: nextStyles };
    });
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
    });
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

  const handlePasteTsv = (e: ClipboardEvent<HTMLInputElement>, r: number, c: number) => {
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
      const el = document.querySelector<HTMLInputElement>(
        `input[data-sheet="${sheetId}"][data-cell="${r}:${c}"]`,
      );
      el?.focus();
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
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
    if (e.key === "ArrowDown" && r + 1 < rowCount) {
      e.preventDefault();
      setActive({ r: r + 1, c });
      setSelectionEnd(null);
      focusCell(r + 1, c);
    } else if (e.key === "ArrowUp" && r > 0) {
      e.preventDefault();
      setActive({ r: r - 1, c });
      setSelectionEnd(null);
      focusCell(r - 1, c);
    } else if (e.key === "ArrowRight" && e.currentTarget.selectionStart === e.currentTarget.value.length && c + 1 < colCount) {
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
    } else if (e.key === "Enter" && r + 1 < rowCount) {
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
    const startX = e.clientX;
    const startW = colWidths[colIdx] ?? 110;
    const onMove = (ev: PointerEvent) => {
      const nextW = Math.max(56, Math.min(400, startW + (ev.clientX - startX)));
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

  const activeStyle = styles[`${active.r}:${active.c}`] ?? {};
  const activeRaw = data[active.r]?.[active.c] ?? "";
  const activeLabel =
    selectionRect.r1 === selectionRect.r2 && selectionRect.c1 === selectionRect.c2
      ? `${colIndexToLetter(active.c)}${active.r + 1}`
      : `${colIndexToLetter(selectionRect.c1)}${selectionRect.r1 + 1}:${colIndexToLetter(selectionRect.c2)}${selectionRect.r2 + 1}`;

  const renderTabs = showSheetTabs ?? isMultiSheet;

  return (
    <div className={`ui-spreadsheet ${className}`.trim()} style={style} {...rest}>
      {showToolbar && !readOnly ? (
        <div className="ui-spreadsheet__toolbar" role="toolbar" aria-label="Spreadsheet formatting">
          <div className="ui-spreadsheet__toolbar-group">
            <button
              type="button"
              className="ui-spreadsheet__tool-btn"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              aria-label="Undo"
              title="Undo"
            >
              <Icon name="undo" size={15} />
            </button>
            <button
              type="button"
              className="ui-spreadsheet__tool-btn"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              aria-label="Redo"
              title="Redo"
            >
              <Icon name="redo" size={15} />
            </button>
          </div>

          <div className="ui-spreadsheet__toolbar-group">
            <button
              type="button"
              className={`ui-spreadsheet__tool-btn ${activeStyle.bold ? "ui-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.bold)}
              aria-label="Bold"
              onClick={() => applyStyleToSelection({ bold: !activeStyle.bold })}
            >
              <Icon name="format_bold" size={15} />
            </button>
            <button
              type="button"
              className={`ui-spreadsheet__tool-btn ${activeStyle.italic ? "ui-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.italic)}
              aria-label="Italic"
              onClick={() => applyStyleToSelection({ italic: !activeStyle.italic })}
            >
              <Icon name="format_italic" size={15} />
            </button>
            <button
              type="button"
              className={`ui-spreadsheet__tool-btn ${activeStyle.underline ? "ui-spreadsheet__tool-btn--active" : ""}`.trim()}
              aria-pressed={Boolean(activeStyle.underline)}
              aria-label="Underline"
              onClick={() => applyStyleToSelection({ underline: !activeStyle.underline })}
            >
              <Icon name="format_underlined" size={15} />
            </button>
          </div>

          <div className="ui-spreadsheet__toolbar-group">
            {(["left", "center", "right"] as const).map((al) => (
              <button
                key={al}
                type="button"
                className={`ui-spreadsheet__tool-btn ${activeStyle.align === al ? "ui-spreadsheet__tool-btn--active" : ""}`.trim()}
                aria-pressed={activeStyle.align === al}
                aria-label={`Align ${al}`}
                onClick={() => applyStyleToSelection({ align: al })}
              >
                <Icon name={`format_align_${al}`} size={15} />
              </button>
            ))}
          </div>

          <div className="ui-spreadsheet__toolbar-group">
            <select
              aria-label="Number format"
              className="ui-spreadsheet__format-select"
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

            <select
              aria-label="Text color"
              className="ui-spreadsheet__format-select"
              value={activeStyle.color ?? ""}
              onChange={(e) => applyStyleToSelection({ color: e.target.value || undefined })}
            >
              <option value="">Text: Auto</option>
              <option value="var(--ui-brand-text)">Text: Brand</option>
              <option value="var(--ui-ok-text)">Text: Success</option>
              <option value="var(--ui-warn-text)">Text: Warning</option>
              <option value="var(--ui-err-text)">Text: Danger</option>
            </select>

            <select
              aria-label="Fill color"
              className="ui-spreadsheet__format-select"
              value={activeStyle.background ?? ""}
              onChange={(e) => applyStyleToSelection({ background: e.target.value || undefined })}
            >
              <option value="">Fill: None</option>
              <option value="var(--ui-brand-soft)">Fill: Brand</option>
              <option value="var(--ui-ok-bg)">Fill: Success</option>
              <option value="var(--ui-warn-bg)">Fill: Warning</option>
              <option value="var(--ui-err-bg)">Fill: Danger</option>
            </select>

            <button
              type="button"
              className="ui-spreadsheet__tool-btn"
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
                  className="ui-spreadsheet__tool-btn"
                  onClick={() => handleSortColumn("asc")}
                  aria-label="Sort ascending"
                  title="Sort active column ascending"
                >
                  <Icon name="arrow_upward" size={15} />
                </button>
                <button
                  type="button"
                  className="ui-spreadsheet__tool-btn"
                  onClick={() => handleSortColumn("desc")}
                  aria-label="Sort descending"
                  title="Sort active column descending"
                >
                  <Icon name="arrow_downward" size={15} />
                </button>
              </>
            ) : null}
          </div>

          {allowCsvExport || allowCsvImport ? (
            <div className="ui-spreadsheet__toolbar-group">
              {allowCsvExport ? (
                <button
                  type="button"
                  className="ui-spreadsheet__tool-btn"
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
                    className="ui-spreadsheet__tool-btn"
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
        <div className="ui-spreadsheet__formula-bar">
          <span className="ui-spreadsheet__cell-ref">{activeLabel}</span>
          <input
            type="text"
            readOnly={readOnly}
            value={activeRaw}
            onChange={(e) => updateCell(active.r, active.c, e.target.value)}
            aria-label={`Formula for ${activeLabel}`}
            placeholder="Value or =SUM(A1:A3), =IF(B2>10,1,0), =B2*C2"
            className="ui-input ui-spreadsheet__formula-input"
          />
        </div>
      ) : null}

      <div className="ui-table-wrap">
        <table className="ui-spreadsheet__table" role="grid">
          {showColumnHeaders ? (
            <thead>
              <tr>
                {showRowHeaders ? <th className="ui-spreadsheet__corner" /> : null}
                {Array.from({ length: colCount }, (_, c) => (
                  <th
                    key={c}
                    className={`ui-spreadsheet__col-head ${c < effFrozenCols ? "ui-spreadsheet__frozen-col" : ""}`.trim()}
                    style={colWidths[c] ? { width: `${colWidths[c]}px`, minWidth: `${colWidths[c]}px` } : undefined}
                  >
                    <span>{colIndexToLetter(c)}</span>
                    <span
                      className="ui-spreadsheet__col-resizer"
                      onPointerDown={(e) => startColResize(e, c)}
                      aria-hidden="true"
                    />
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {data.map((row, r) => (
              <tr key={r} className={r < effFrozenRows ? "ui-spreadsheet__frozen-row" : undefined}>
                {showRowHeaders ? (
                  <th scope="row" className="ui-spreadsheet__row-head">
                    {r + 1}
                  </th>
                ) : null}
                {Array.from({ length: colCount }, (_, c) => {
                  // Check merge occlusion
                  const coveringMerge = merges.find(
                    (m) => r >= m.startRow && r <= m.endRow && c >= m.startCol && c <= m.endCol,
                  );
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
                    : formatDisplayValue(evaluated, cellStyle?.format);

                  const inlineInputStyle: CSSProperties = {
                    fontWeight: cellStyle?.bold ? 700 : undefined,
                    fontStyle: cellStyle?.italic ? "italic" : undefined,
                    textDecoration: cellStyle?.underline ? "underline" : undefined,
                    textAlign: cellStyle?.align,
                    color: cellStyle?.color,
                    background: cellStyle?.background,
                  };

                  return (
                    <td
                      key={c}
                      rowSpan={
                        coveringMerge ? coveringMerge.endRow - coveringMerge.startRow + 1 : undefined
                      }
                      colSpan={
                        coveringMerge ? coveringMerge.endCol - coveringMerge.startCol + 1 : undefined
                      }
                      className={`ui-spreadsheet__cell ${
                        isActive ? "ui-spreadsheet__cell--active" : ""
                      } ${isInSelection && !isActive ? "ui-spreadsheet__cell--selected" : ""} ${
                        c < effFrozenCols ? "ui-spreadsheet__frozen-col" : ""
                      }`.trim()}
                      style={colWidths[c] ? { width: `${colWidths[c]}px`, minWidth: `${colWidths[c]}px` } : undefined}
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
                        className="ui-spreadsheet__input"
                        style={inlineInputStyle}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {renderTabs && propSheets ? (
        <div className="ui-spreadsheet__tabs" role="tablist" aria-label="Worksheet tabs">
          {propSheets.map((s) => {
            const isSelected = s.id === activeSheet.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`ui-spreadsheet__tab ${isSelected ? "ui-spreadsheet__tab--active" : ""}`.trim()}
                onClick={() => {
                  if (controlledSheetId === undefined) setInternalSheetId(s.id);
                  onActiveSheetChange?.(s.id);
                  setActive({ r: 0, c: 0 });
                  setSelectionEnd(null);
                }}
              >
                {s.name}
              </button>
            );
          })}
          {allowAddSheet && onSheetsChange ? (
            <button
              type="button"
              className="ui-spreadsheet__tab ui-spreadsheet__tab--add"
              aria-label="Add sheet"
              onClick={() => {
                const nextId = `sheet-${propSheets.length + 1}`;
                const nextSheet: SpreadsheetSheet = {
                  id: nextId,
                  name: `Sheet ${propSheets.length + 1}`,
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
