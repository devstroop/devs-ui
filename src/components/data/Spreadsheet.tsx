import { useCallback, useEffect, useState, type HTMLAttributes, type KeyboardEvent } from "react";

export interface SpreadsheetProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  data: string[][];
  onChange?: (nextData: string[][]) => void;
  readOnly?: boolean;
  showFormulaBar?: boolean;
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

function evaluateCell(
  data: string[][],
  raw: string,
  visited = new Set<string>(),
): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("=")) return raw;
  const expr = trimmed.slice(1).trim();

  const fnMatch = /^(SUM|AVG|MIN|MAX)\(([A-Z]+\d+):([A-Z]+\d+)\)$/i.exec(expr);
  if (fnMatch) {
    const fn = fnMatch[1].toUpperCase();
    const start = parseCellRef(fnMatch[2]);
    const end = parseCellRef(fnMatch[3]);
    if (!start || !end) return "#REF!";
    const vals: number[] = [];
    for (let r = Math.min(start.r, end.r); r <= Math.max(start.r, end.r); r += 1) {
      for (let c = Math.min(start.c, end.c); c <= Math.max(start.c, end.c); c += 1) {
        const key = `${r}:${c}`;
        if (visited.has(key)) return "#CYCLE!";
        const nextVisited = new Set(visited);
        nextVisited.add(key);
        const cellVal = evaluateCell(data, data[r]?.[c] ?? "", nextVisited);
        if (cellVal === "" || cellVal === null || cellVal === undefined) continue;
        const num = Number(cellVal);
        if (Number.isFinite(num)) vals.push(num);
      }
    }
    if (vals.length === 0) return "0";
    if (fn === "SUM") return String(vals.reduce((a, b) => a + b, 0));
    if (fn === "AVG") return String(Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)));
    if (fn === "MIN") return String(Math.min(...vals));
    if (fn === "MAX") return String(Math.max(...vals));
  }

  // Simple cell reference e.g. =A1
  const singleRef = parseCellRef(expr);
  if (singleRef) {
    const key = `${singleRef.r}:${singleRef.c}`;
    if (visited.has(key)) return "#CYCLE!";
    const nextVisited = new Set(visited);
    nextVisited.add(key);
    return evaluateCell(data, data[singleRef.r]?.[singleRef.c] ?? "", nextVisited);
  }

  return raw;
}

export function Spreadsheet({
  data,
  onChange,
  readOnly = false,
  showFormulaBar = true,
  className = "",
  style,
  ...rest
}: SpreadsheetProps) {
  const [active, setActive] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const rowCount = data.length;
  const colCount = data.reduce((max, row) => Math.max(max, row.length), 0);

  useEffect(() => {
    setActive((prev) => {
      const nextR = rowCount > 0 ? Math.min(prev.r, rowCount - 1) : 0;
      const nextC = colCount > 0 ? Math.min(prev.c, colCount - 1) : 0;
      return nextR === prev.r && nextC === prev.c ? prev : { r: nextR, c: nextC };
    });
  }, [rowCount, colCount]);

  const updateCell = useCallback(
    (r: number, c: number, val: string) => {
      if (readOnly || !onChange || r < 0 || c < 0) return;
      const next = [...data];
      while (next.length <= r) next.push([]);
      const copy = [...next[r]];
      while (copy.length <= c) copy.push("");
      copy[c] = val;
      next[r] = copy;
      onChange(next);
    },
    [data, onChange, readOnly],
  );

  const focusCell = (r: number, c: number) => {
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLInputElement>(`input[data-cell="${r}:${c}"]`);
      el?.focus();
    });
  };
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
    if (e.key === "ArrowDown" && r + 1 < rowCount) {
      e.preventDefault();
      setActive({ r: r + 1, c });
      focusCell(r + 1, c);
    } else if (e.key === "ArrowUp" && r > 0) {
      e.preventDefault();
      setActive({ r: r - 1, c });
      focusCell(r - 1, c);
    } else if (e.key === "Enter" && r + 1 < rowCount) {
      e.preventDefault();
      setActive({ r: r + 1, c });
      focusCell(r + 1, c);
    }
  };

  const activeRaw = data[active.r]?.[active.c] ?? "";
  const activeLabel = `${colIndexToLetter(active.c)}${active.r + 1}`;

  return (
    <div className={`ui-spreadsheet ${className}`.trim()} style={style} {...rest}>
      {showFormulaBar ? (
        <div className="ui-spreadsheet__formula-bar">
          <span className="ui-spreadsheet__cell-ref">{activeLabel}</span>
          <input
            type="text"
            readOnly={readOnly}
            value={activeRaw}
            onChange={(e) => updateCell(active.r, active.c, e.target.value)}
            aria-label={`Formula for ${activeLabel}`}
            placeholder="Value or =SUM(A1:A3)"
            className="ui-input ui-spreadsheet__formula-input"
          />
        </div>
      ) : null}

      <div className="ui-table-wrap">
        <table className="ui-spreadsheet__table" role="grid">
          <thead>
            <tr>
              <th className="ui-spreadsheet__corner" />
              {Array.from({ length: colCount }, (_, c) => (
                <th key={c} className="ui-spreadsheet__col-head">
                  {colIndexToLetter(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, r) => (
              <tr key={r}>
                <th scope="row" className="ui-spreadsheet__row-head">
                  {r + 1}
                </th>
                {Array.from({ length: colCount }, (_, c) => {
                  const isActive = active.r === r && active.c === c;
                  const rawVal = row[c] ?? "";
                  const displayVal = isActive ? rawVal : evaluateCell(data, rawVal);
                  return (
                    <td
                      key={c}
                      className={`ui-spreadsheet__cell ${
                        isActive ? "ui-spreadsheet__cell--active" : ""
                      }`.trim()}
                    >
                      <input
                        type="text"
                        readOnly={readOnly}
                        value={displayVal}
                        onFocus={() => setActive({ r, c })}
                        onChange={(e) => updateCell(r, c, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, r, c)}
                        data-cell={`${r}:${c}`}
                        aria-label={`Cell ${colIndexToLetter(c)}${r + 1}`}
                        className="ui-spreadsheet__input"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
