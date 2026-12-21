import {
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { EmptyState } from "../feedback/EmptyState.js";
import { Icon } from "../fundamentals/Icon.js";

export type PivotAggregate = "sum" | "avg" | "count" | "min" | "max";
export type PivotGridLines = "default" | "both" | "horizontal" | "vertical" | "none";

export interface PivotAggregateConfig<T = Record<string, unknown>> {
  field: keyof T & string;
  aggregate: PivotAggregate;
  label?: string;
  formatValue?: (value: number) => string;
}

export interface PivotFieldsState<T = Record<string, unknown>> {
  rowFields: Array<keyof T & string>;
  columnFields: Array<keyof T & string>;
  aggregates: PivotAggregateConfig<T>[];
}

export interface PivotProps<T extends Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  data: T[];
  rowField?: keyof T & string;
  columnField?: keyof T & string;
  valueField?: keyof T & string;
  rowFields?: Array<keyof T & string>;
  columnFields?: Array<keyof T & string>;
  aggregates?: PivotAggregateConfig<T>[];
  availableFields?: Array<keyof T & string>;
  aggregate?: PivotAggregate;
  allowAggregateSwitch?: boolean;
  allowFieldsPicking?: boolean;
  allowSorting?: boolean;
  allowFiltering?: boolean;
  topN?: number;
  othersText?: string;
  showRowTotals?: boolean;
  showColumnTotals?: boolean;
  gridLines?: PivotGridLines;
  striped?: boolean;
  loading?: boolean;
  rowHeaderLabel?: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  emptyTemplate?: ReactNode;
  onFieldsChange?: (state: PivotFieldsState<T>) => void;
  loadData?: (params: PivotFieldsState<T> & { sortDir?: "asc" | "desc"; filter?: string }) => void;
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

interface RowTreeNode {
  key: string;
  label: string;
  depth: number;
  path: string[];
  children: RowTreeNode[];
  items: Record<string, unknown>[];
}

export function Pivot<T extends Record<string, unknown>>({
  data,
  rowField,
  columnField,
  valueField,
  rowFields: propRowFields,
  columnFields: propColumnFields,
  aggregates: propAggregates,
  availableFields,
  aggregate: initialAggregate = "sum",
  allowAggregateSwitch = false,
  allowFieldsPicking = false,
  allowSorting = false,
  allowFiltering = false,
  topN,
  othersText = "Others",
  showRowTotals = true,
  showColumnTotals = true,
  gridLines = "default",
  striped = false,
  loading = false,
  rowHeaderLabel,
  formatValue = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2)),
  emptyLabel = "No pivot data",
  emptyTemplate,
  onFieldsChange,
  loadData,
  className = "",
  style,
  ...rest
}: PivotProps<T>) {
  const resolvedInitialRows = useMemo<Array<keyof T & string>>(() => {
    if (propRowFields && propRowFields.length > 0) return propRowFields;
    if (rowField) return [rowField];
    return [];
  }, [propRowFields, rowField]);

  const resolvedInitialCols = useMemo<Array<keyof T & string>>(() => {
    if (propColumnFields && propColumnFields.length > 0) return propColumnFields;
    if (columnField) return [columnField];
    return [];
  }, [propColumnFields, columnField]);

  const [agg, setAgg] = useState<PivotAggregate>(initialAggregate);
  useEffect(() => {
    setAgg(initialAggregate);
  }, [initialAggregate]);

  const [activeRowFields, setActiveRowFields] = useState<Array<keyof T & string>>(resolvedInitialRows);
  const [activeColFields, setActiveColFields] = useState<Array<keyof T & string>>(resolvedInitialCols);
  const [activeAggregates, setActiveAggregates] = useState<PivotAggregateConfig<T>[]>(() => {
    if (propAggregates && propAggregates.length > 0) return propAggregates;
    if (valueField) return [{ field: valueField, aggregate: initialAggregate }];
    return [];
  });

  useEffect(() => {
    setActiveRowFields(resolvedInitialRows);
  }, [resolvedInitialRows]);

  useEffect(() => {
    setActiveColFields(resolvedInitialCols);
  }, [resolvedInitialCols]);

  useEffect(() => {
    if (propAggregates && propAggregates.length > 0) {
      setActiveAggregates(propAggregates);
    } else if (valueField) {
      setActiveAggregates([{ field: valueField, aggregate: agg }]);
    }
  }, [propAggregates, valueField, agg]);

  const [collapsedRows, setCollapsedRows] = useState<Set<string>>(new Set());
  const [sortDir, setSortDir] = useState<"asc" | "desc" | undefined>(undefined);
  const [sortByTotal, setSortByTotal] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const allFields = useMemo<Array<keyof T & string>>(() => {
    if (availableFields && availableFields.length > 0) return availableFields;
    if (data.length === 0) return [];
    return Object.keys(data[0]) as Array<keyof T & string>;
  }, [availableFields, data]);

  // Notify loadData when configuration changes
  useEffect(() => {
    loadData?.({
      rowFields: activeRowFields,
      columnFields: activeColFields,
      aggregates: activeAggregates,
      sortDir,
      filter: filterText || undefined,
    });
  }, [activeRowFields, activeColFields, activeAggregates, sortDir, filterText, loadData]);

  const updateFields = (
    nextRows: Array<keyof T & string>,
    nextCols: Array<keyof T & string>,
    nextAggs: PivotAggregateConfig<T>[],
  ) => {
    setActiveRowFields(nextRows);
    setActiveColFields(nextCols);
    setActiveAggregates(nextAggs);
    onFieldsChange?.({ rowFields: nextRows, columnFields: nextCols, aggregates: nextAggs });
  };

  // Effective aggregates (always at least 1 if valueField or aggregates exist)
  const effectiveAggregates = useMemo<PivotAggregateConfig<T>[]>(() => {
    if (activeAggregates.length > 0) return activeAggregates;
    if (valueField) return [{ field: valueField, aggregate: agg }];
    return [];
  }, [activeAggregates, valueField, agg]);

  // Build filtered dataset, column combinations, and row hierarchy
  const { filteredData, colTuples, visibleRows, colHeaderLevels } = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    const filteredData = query
      ? data.filter((item) => {
          const rowMatch = activeRowFields.some((f) =>
            String(item[f] ?? "").toLowerCase().includes(query),
          );
          const colMatch = activeColFields.some((f) =>
            String(item[f] ?? "").toLowerCase().includes(query),
          );
          return rowMatch || colMatch;
        })
      : data;

    // Collect distinct column tuples
    const colTupleMap = new Map<string, string[]>();
    if (activeColFields.length === 0) {
      colTupleMap.set("__all__", ["All"]);
    } else {
      for (const item of filteredData) {
        const tuple = activeColFields.map((f) => String(item[f] ?? "(Empty)"));
        const key = tuple.join("\0");
        if (!colTupleMap.has(key)) colTupleMap.set(key, tuple);
      }
    }
    const tuples = Array.from(colTupleMap.entries()).map(([key, parts]) => ({ key, parts }));

    // Build column header levels with colSpan
    const levels: Array<Array<{ label: string; span: number; key: string }>> = [];
    const numAggs = Math.max(1, effectiveAggregates.length);
    if (activeColFields.length <= 1) {
      levels.push(
        tuples.map((t) => ({
          label: t.parts[0] ?? "All",
          span: numAggs,
          key: t.key,
        })),
      );
    } else {
      // Sort tuples hierarchically by parts so identical parent headers are adjacent
      tuples.sort((a, b) => a.key.localeCompare(b.key));
      for (let depth = 0; depth < activeColFields.length; depth++) {
        const rowHeaders: Array<{ label: string; span: number; key: string }> = [];
        for (const t of tuples) {
          const prefix = t.parts.slice(0, depth + 1).join("\0");
          const last = rowHeaders[rowHeaders.length - 1];
          if (last && last.key === prefix) {
            last.span += numAggs;
          } else {
            rowHeaders.push({ label: t.parts[depth], span: numAggs, key: prefix });
          }
        }
        levels.push(rowHeaders);
      }
    }

    // Build hierarchical row tree
    const buildTree = (items: T[], depth: number, parentPath: string[]): RowTreeNode[] => {
      if (depth >= activeRowFields.length) return [];
      const field = activeRowFields[depth];
      const groups = new Map<string, T[]>();
      for (const item of items) {
        const val = String(item[field] ?? "(Empty)");
        const list = groups.get(val);
        if (list) list.push(item);
        else groups.set(val, [item]);
      }

      let nodes: RowTreeNode[] = Array.from(groups.entries()).map(([label, groupItems]) => {
        const path = [...parentPath, label];
        const key = path.join("\0");
        return {
          key,
          label,
          depth,
          path,
          items: groupItems,
          children: buildTree(groupItems, depth + 1, path),
        };
      });

      // Top-N grouping at top level
      if (depth === 0 && topN && topN > 0 && nodes.length > topN && effectiveAggregates.length > 0) {
        const primaryAgg = effectiveAggregates[0];
        const score = (n: RowTreeNode) => {
          const vals = n.items
            .map((it) => Number(it[primaryAgg.field]))
            .filter(Number.isFinite);
          return computeAggregate(vals, primaryAgg.aggregate);
        };
        nodes.sort((a, b) => score(b) - score(a));
        const kept = nodes.slice(0, topN);
        const restNodes = nodes.slice(topN);
        const othersItems = restNodes.flatMap((n) => n.items);
        if (othersItems.length > 0) {
          kept.push({
            key: "__others__",
            label: othersText,
            depth: 0,
            path: [othersText],
            items: othersItems,
            children: [],
          });
        }
        nodes = kept;
      }

      // Sorting
      if (sortDir) {
        const dir = sortDir === "asc" ? 1 : -1;
        if (sortByTotal && effectiveAggregates.length > 0) {
          const primaryAgg = effectiveAggregates[0];
          const score = (n: RowTreeNode) => {
            const vals = n.items
              .map((it) => Number(it[primaryAgg.field]))
              .filter(Number.isFinite);
            return computeAggregate(vals, primaryAgg.aggregate);
          };
          nodes.sort((a, b) => (score(a) - score(b)) * dir);
        } else {
          nodes.sort((a, b) => a.label.localeCompare(b.label) * dir);
        }
      }

      return nodes;
    };

    const roots =
      activeRowFields.length === 0
        ? [
            {
              key: "__all_rows__",
              label: "All",
              depth: 0,
              path: ["All"],
              items: filteredData,
              children: [],
            },
          ]
        : buildTree(filteredData, 0, []);

    // Flatten visible rows respecting collapsedRows
    const flat: RowTreeNode[] = [];
    const visit = (node: RowTreeNode) => {
      flat.push(node);
      if (node.children.length > 0 && !collapsedRows.has(node.key)) {
        for (const child of node.children) visit(child);
      }
    };
    for (const r of roots) visit(r);

    return {
      filteredData,
      colTuples: tuples,
      visibleRows: flat,
      colHeaderLevels: levels,
    };
  }, [
    data,
    activeRowFields,
    activeColFields,
    effectiveAggregates,
    filterText,
    topN,
    othersText,
    sortDir,
    sortByTotal,
    collapsedRows,
  ]);

  const computeCellValue = (
    items: Record<string, unknown>[],
    colTuple: { key: string; parts: string[] } | null,
    aggCfg: PivotAggregateConfig<T>,
  ): number | null => {
    const vals: number[] = [];
    for (const item of items) {
      if (colTuple && activeColFields.length > 0) {
        const matches = activeColFields.every(
          (f, i) => String(item[f] ?? "(Empty)") === colTuple.parts[i],
        );
        if (!matches) continue;
      }
      const num = Number(item[aggCfg.field]);
      if (Number.isFinite(num)) vals.push(num);
    }
    if (vals.length === 0) return null;
    return computeAggregate(vals, aggCfg.aggregate);
  };

  const toggleRowCollapse = (key: string) => {
    setCollapsedRows((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const cycleSort = (byTotal: boolean) => {
    setSortByTotal(byTotal);
    setSortDir((prev) => (prev === "asc" ? "desc" : prev === "desc" ? undefined : "asc"));
  };

  const toggleFieldRole = (field: keyof T & string, role: "row" | "col" | "value") => {
    if (role === "row") {
      const exists = activeRowFields.includes(field);
      const nextRows = exists
        ? activeRowFields.filter((f) => f !== field)
        : [...activeRowFields, field];
      const nextCols = activeColFields.filter((f) => f !== field);
      updateFields(nextRows, nextCols, activeAggregates);
    } else if (role === "col") {
      const exists = activeColFields.includes(field);
      const nextCols = exists
        ? activeColFields.filter((f) => f !== field)
        : [...activeColFields, field];
      const nextRows = activeRowFields.filter((f) => f !== field);
      updateFields(nextRows, nextCols, activeAggregates);
    } else {
      const exists = activeAggregates.some((a) => a.field === field);
      const nextAggs = exists
        ? activeAggregates.filter((a) => a.field !== field)
        : [...activeAggregates, { field, aggregate: agg }];
      if (nextAggs.length > 0) {
        updateFields(activeRowFields, activeColFields, nextAggs);
      }
    }
  };

  if (data.length === 0 && !loading) {
    if (emptyTemplate) {
      return (
        <div className={`ui-pivot ${className}`.trim()} style={style} {...rest}>
          {emptyTemplate}
        </div>
      );
    }
    return <EmptyState title={emptyLabel} className={className} style={style} />;
  }

  const showToolbar = allowAggregateSwitch || allowFieldsPicking || allowFiltering;
  const showMultiMeasureHeader = effectiveAggregates.length > 1;
  const headerRowCount = colHeaderLevels.length + (showMultiMeasureHeader ? 1 : 0);

  const tableClasses = [
    "ui-table",
    "ui-pivot__table",
    gridLines !== "default" ? `ui-pivot__table--grid-${gridLines}` : "",
    striped ? "ui-pivot__table--striped" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={`ui-pivot ${loading ? "ui-pivot--loading" : ""} ${className}`.trim()}
      style={style}
      aria-busy={loading || undefined}
      {...rest}
    >
      {showToolbar ? (
        <div className="ui-pivot__toolbar">
          <span className="ui-pivot__meta">
            {activeRowFields.join(" / ") || "All"} × {activeColFields.join(" / ") || "All"}
            {effectiveAggregates.length > 0
              ? ` (${effectiveAggregates.map((a) => a.label ?? `${a.aggregate}(${a.field})`).join(", ")})`
              : ""}
          </span>
          <div className="ui-pivot__toolbar-controls">
            {allowFiltering ? (
              <input
                type="search"
                className="ui-pivot__filter-input"
                placeholder="Filter rows/cols..."
                aria-label="Filter pivot rows and columns"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
              />
            ) : null}

            {allowAggregateSwitch ? (
              <select
                aria-label="Pivot aggregation"
                value={agg}
                onChange={(e) => {
                  const nextAgg = e.target.value as PivotAggregate;
                  setAgg(nextAgg);
                  if (propAggregates && propAggregates.length > 0) {
                    const updated = activeAggregates.map((a, idx) =>
                      idx === 0 ? { ...a, aggregate: nextAgg } : a,
                    );
                    updateFields(activeRowFields, activeColFields, updated);
                  }
                }}
                className="ui-datafilter__select"
              >
                <option value="sum">Sum</option>
                <option value="avg">Average</option>
                <option value="count">Count</option>
                <option value="min">Min</option>
                <option value="max">Max</option>
              </select>
            ) : null}

            {allowFieldsPicking ? (
              <button
                type="button"
                className={`ui-gantt__tool-btn ${pickerOpen ? "ui-gantt__tool-btn--active" : ""}`.trim()}
                aria-expanded={pickerOpen}
                onClick={() => setPickerOpen((o) => !o)}
              >
                <Icon name="tune" size={14} />
                <span>Fields</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {allowFieldsPicking && pickerOpen ? (
        <div className="ui-pivot__picker" role="region" aria-label="Pivot fields picker">
          <div className="ui-pivot__picker-group">
            <span className="ui-pivot__picker-title">Rows</span>
            <div className="ui-pivot__picker-chips">
              {allFields.map((f) => {
                const active = activeRowFields.includes(f);
                return (
                  <button
                    key={`r-${f}`}
                    type="button"
                    className={`ui-pivot__chip ${active ? "ui-pivot__chip--active" : ""}`.trim()}
                    aria-pressed={active}
                    onClick={() => toggleFieldRole(f, "row")}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ui-pivot__picker-group">
            <span className="ui-pivot__picker-title">Columns</span>
            <div className="ui-pivot__picker-chips">
              {allFields.map((f) => {
                const active = activeColFields.includes(f);
                return (
                  <button
                    key={`c-${f}`}
                    type="button"
                    className={`ui-pivot__chip ${active ? "ui-pivot__chip--active" : ""}`.trim()}
                    aria-pressed={active}
                    onClick={() => toggleFieldRole(f, "col")}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ui-pivot__picker-group">
            <span className="ui-pivot__picker-title">Values</span>
            <div className="ui-pivot__picker-chips">
              {allFields.map((f) => {
                const active = activeAggregates.some((a) => a.field === f);
                return (
                  <button
                    key={`v-${f}`}
                    type="button"
                    className={`ui-pivot__chip ${active ? "ui-pivot__chip--active" : ""}`.trim()}
                    aria-pressed={active}
                    onClick={() => toggleFieldRole(f, "value")}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      <div className="ui-table-wrap">
        <table className={tableClasses}>
          <thead>
            {colHeaderLevels.map((level, lvlIdx) => (
              <tr key={`hdr-${lvlIdx}`}>
                {lvlIdx === 0 ? (
                  <th rowSpan={headerRowCount} className="ui-pivot__corner-head">
                    {allowSorting ? (
                      <button
                        type="button"
                        className="ui-pivot__sort-btn"
                        onClick={() => cycleSort(false)}
                      >
                        <span>{rowHeaderLabel ?? (activeRowFields.join(" / ") || "Row")}</span>
                        {sortDir && !sortByTotal ? (
                          <Icon name={sortDir === "asc" ? "arrow_upward" : "arrow_downward"} size={14} />
                        ) : null}
                      </button>
                    ) : (
                      rowHeaderLabel ?? (activeRowFields.join(" / ") || "Row")
                    )}
                  </th>
                ) : null}

                {level.map((cell) => (
                  <th
                    key={cell.key}
                    colSpan={cell.span}
                    className="ui-pivot__num"
                  >
                    {cell.label}
                  </th>
                ))}

                {lvlIdx === 0 && showRowTotals ? (
                  <th
                    rowSpan={showMultiMeasureHeader ? colHeaderLevels.length : headerRowCount}
                    colSpan={effectiveAggregates.length}
                    className="ui-pivot__num ui-pivot__total-head"
                  >
                    {allowSorting ? (
                      <button
                        type="button"
                        className="ui-pivot__sort-btn ui-pivot__sort-btn--end"
                        onClick={() => cycleSort(true)}
                      >
                        <span>Total</span>
                        {sortDir && sortByTotal ? (
                          <Icon name={sortDir === "asc" ? "arrow_upward" : "arrow_downward"} size={14} />
                        ) : null}
                      </button>
                    ) : (
                      "Total"
                    )}
                  </th>
                ) : null}
              </tr>
            ))}

            {showMultiMeasureHeader ? (
              <tr>
                {colTuples.map((t) =>
                  effectiveAggregates.map((aggCfg, aIdx) => (
                    <th key={`${t.key}-m-${aIdx}`} className="ui-pivot__num ui-pivot__measure-head">
                      {aggCfg.label ?? `${aggCfg.aggregate}(${aggCfg.field})`}
                    </th>
                  )),
                )}
                {showRowTotals
                  ? effectiveAggregates.map((aggCfg, aIdx) => (
                      <th
                        key={`tot-m-${aIdx}`}
                        className="ui-pivot__num ui-pivot__total-head ui-pivot__measure-head"
                      >
                        {aggCfg.label ?? `${aggCfg.aggregate}(${aggCfg.field})`}
                      </th>
                    ))
                  : null}
              </tr>
            ) : null}
          </thead>

          <tbody>
            {visibleRows.map((row) => {
              const hasChildren = row.children.length > 0;
              const isCollapsed = collapsedRows.has(row.key);
              return (
                <tr
                  key={row.key}
                  className={hasChildren ? "ui-pivot__group-row" : undefined}
                >
                  <th
                    scope="row"
                    className="ui-pivot__row-head"
                    style={{ paddingInlineStart: `${12 + row.depth * 18}px` }}
                  >
                    <span className="ui-pivot__row-label">
                      {hasChildren ? (
                        <button
                          type="button"
                          className="ui-gantt__expand-btn"
                          onClick={() => toggleRowCollapse(row.key)}
                          aria-label={isCollapsed ? `Expand ${row.label}` : `Collapse ${row.label}`}
                          aria-expanded={!isCollapsed}
                        >
                          <Icon name={isCollapsed ? "chevron_right" : "expand_more"} size={14} />
                        </button>
                      ) : null}
                      <span>{row.label}</span>
                    </span>
                  </th>

                  {colTuples.map((t) =>
                    effectiveAggregates.map((aggCfg, aIdx) => {
                      const val = computeCellValue(row.items, t, aggCfg);
                      const fmt = aggCfg.formatValue ?? formatValue;
                      return (
                        <td key={`${t.key}-${aIdx}`} className="ui-pivot__num">
                          {val === null ? "—" : fmt(val)}
                        </td>
                      );
                    }),
                  )}

                  {showRowTotals
                    ? effectiveAggregates.map((aggCfg, aIdx) => {
                        const val = computeCellValue(row.items, null, aggCfg);
                        const fmt = aggCfg.formatValue ?? formatValue;
                        return (
                          <td key={`rt-${aIdx}`} className="ui-pivot__num ui-pivot__total">
                            {val === null ? "—" : fmt(val)}
                          </td>
                        );
                      })
                    : null}
                </tr>
              );
            })}
          </tbody>

          {showColumnTotals ? (
            <tfoot>
              <tr>
                <th scope="row" className="ui-pivot__row-head">
                  Total
                </th>
                {colTuples.map((t) =>
                  effectiveAggregates.map((aggCfg, aIdx) => {
                    const val = computeCellValue(filteredData, t, aggCfg);
                    const fmt = aggCfg.formatValue ?? formatValue;
                    return (
                      <td key={`ct-${t.key}-${aIdx}`} className="ui-pivot__num ui-pivot__total">
                        {val === null ? "—" : fmt(val)}
                      </td>
                    );
                  }),
                )}
                {showRowTotals
                  ? effectiveAggregates.map((aggCfg, aIdx) => {
                      const val = computeCellValue(filteredData, null, aggCfg);
                      const fmt = aggCfg.formatValue ?? formatValue;
                      return (
                        <td key={`gt-${aIdx}`} className="ui-pivot__num ui-pivot__grand-total">
                          {val === null ? "—" : fmt(val)}
                        </td>
                      );
                    })
                  : null}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
