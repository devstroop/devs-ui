import { useEffect, useMemo, useState, type HTMLAttributes } from "react";
import { EmptyState } from "../feedback/EmptyState.js";

export type PivotAggregate = "sum" | "avg" | "count" | "min" | "max";

export interface PivotProps<T extends Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  data: T[];
  rowField: keyof T & string;
  columnField: keyof T & string;
  valueField: keyof T & string;
  aggregate?: PivotAggregate;
  allowAggregateSwitch?: boolean;
  showRowTotals?: boolean;
  showColumnTotals?: boolean;
  rowHeaderLabel?: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
}

function computeAggregate(values: number[], agg: PivotAggregate): number {
  if (agg === "count") return values.length;
  if (values.length === 0) return 0;
  switch (agg) {
    case "sum":
      return values.reduce((a, b) => a + b, 0);
    case "avg":
      return values.reduce((a, b) => a + b, 0) / values.length;
    case "min":
      return Math.min(...values);
    case "max":
      return Math.max(...values);
  }
}

export function Pivot<T extends Record<string, unknown>>({
  data,
  rowField,
  columnField,
  valueField,
  aggregate: initialAggregate = "sum",
  allowAggregateSwitch = false,
  showRowTotals = true,
  showColumnTotals = true,
  rowHeaderLabel,
  formatValue = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2)),
  emptyLabel = "No pivot data",
  className = "",
  style,
  ...rest
}: PivotProps<T>) {
  const [agg, setAgg] = useState<PivotAggregate>(initialAggregate);
  useEffect(() => {
    setAgg(initialAggregate);
  }, [initialAggregate]);

  const { rowKeys, colKeys, cells, rowTotals, colTotals, grandTotal } = useMemo(() => {
    const rSet = new Set<string>();
    const cSet = new Set<string>();
    const buckets = new Map<string, number[]>();
    const rowBuckets = new Map<string, number[]>();
    const colBuckets = new Map<string, number[]>();
    const allVals: number[] = [];

    for (const item of data) {
      const rk = String(item[rowField] ?? "(Empty)");
      const ck = String(item[columnField] ?? "(Empty)");
      const num = Number(item[valueField]);
      if (!Number.isFinite(num)) continue;
      const val = num;

      rSet.add(rk);
      cSet.add(ck);
      const cellKey = `${rk}\0${ck}`;
      const list = buckets.get(cellKey);
      if (list) list.push(val);
      else buckets.set(cellKey, [val]);

      const rList = rowBuckets.get(rk);
      if (rList) rList.push(val);
      else rowBuckets.set(rk, [val]);

      const cList = colBuckets.get(ck);
      if (cList) cList.push(val);
      else colBuckets.set(ck, [val]);

      allVals.push(val);
    }

    const rKeys = Array.from(rSet);
    const cKeys = Array.from(cSet);
    const cellMap = new Map<string, number | null>();
    for (const rk of rKeys) {
      for (const ck of cKeys) {
        const vals = buckets.get(`${rk}\0${ck}`);
        cellMap.set(`${rk}\0${ck}`, vals ? computeAggregate(vals, agg) : null);
      }
    }

    const rTotals = new Map<string, number>();
    for (const rk of rKeys) {
      rTotals.set(rk, computeAggregate(rowBuckets.get(rk) ?? [], agg));
    }

    const cTotals = new Map<string, number>();
    for (const ck of cKeys) {
      cTotals.set(ck, computeAggregate(colBuckets.get(ck) ?? [], agg));
    }

    return {
      rowKeys: rKeys,
      colKeys: cKeys,
      cells: cellMap,
      rowTotals: rTotals,
      colTotals: cTotals,
      grandTotal: computeAggregate(allVals, agg),
    };
  }, [data, rowField, columnField, valueField, agg]);

  if (data.length === 0) {
    return <EmptyState title={emptyLabel} className={className} style={style} />;
  }

  return (
    <div className={`ui-pivot ${className}`.trim()} style={style} {...rest}>
      {allowAggregateSwitch ? (
        <div className="ui-pivot__toolbar">
          <span className="ui-pivot__meta">
            {rowField} × {columnField} ({valueField})
          </span>
          <select
            aria-label="Pivot aggregation"
            value={agg}
            onChange={(e) => setAgg(e.target.value as PivotAggregate)}
            className="ui-datafilter__select"
          >
            <option value="sum">Sum</option>
            <option value="avg">Average</option>
            <option value="count">Count</option>
            <option value="min">Min</option>
            <option value="max">Max</option>
          </select>
        </div>
      ) : null}

      <div className="ui-table-wrap">
        <table className="ui-table ui-pivot__table">
          <thead>
            <tr>
              <th>{rowHeaderLabel ?? rowField}</th>
              {colKeys.map((ck) => (
                <th key={ck} className="ui-pivot__num">
                  {ck}
                </th>
              ))}
              {showRowTotals ? <th className="ui-pivot__num ui-pivot__total-head">Total</th> : null}
            </tr>
          </thead>
          <tbody>
            {rowKeys.map((rk) => (
              <tr key={rk}>
                <th scope="row" className="ui-pivot__row-head">
                  {rk}
                </th>
                {colKeys.map((ck) => {
                  const val = cells.get(`${rk}\0${ck}`);
                  return (
                    <td key={ck} className="ui-pivot__num">
                      {val === null || val === undefined ? "—" : formatValue(val)}
                    </td>
                  );
                })}
                {showRowTotals ? (
                  <td className="ui-pivot__num ui-pivot__total">
                    {formatValue(rowTotals.get(rk) ?? 0)}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
          {showColumnTotals ? (
            <tfoot>
              <tr>
                <th scope="row" className="ui-pivot__row-head">
                  Total
                </th>
                {colKeys.map((ck) => (
                  <td key={ck} className="ui-pivot__num ui-pivot__total">
                    {formatValue(colTotals.get(ck) ?? 0)}
                  </td>
                ))}
                {showRowTotals ? (
                  <td className="ui-pivot__num ui-pivot__grand-total">
                    {formatValue(grandTotal)}
                  </td>
                ) : null}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
