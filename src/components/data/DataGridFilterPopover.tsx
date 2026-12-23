import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";

export type DataGridFilterOperator =
  | "contains"
  | "notContains"
  | "equals"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "isEmpty"
  | "isNotEmpty";

export interface DataGridFilterCondition {
  operator: DataGridFilterOperator;
  value: string;
}

export interface DataGridColumnFilter {
  logic: "and" | "or";
  first: DataGridFilterCondition;
  second?: DataGridFilterCondition;
}

export const DATA_GRID_FILTER_OPERATORS: Array<{
  value: DataGridFilterOperator;
  label: string;
  needsValue: boolean;
}> = [
  { value: "contains", label: "Contains", needsValue: true },
  { value: "notContains", label: "Does not contain", needsValue: true },
  { value: "equals", label: "Equals", needsValue: true },
  { value: "notEquals", label: "Does not equal", needsValue: true },
  { value: "startsWith", label: "Starts with", needsValue: true },
  { value: "endsWith", label: "Ends with", needsValue: true },
  { value: "gt", label: "Greater than", needsValue: true },
  { value: "gte", label: "Greater than or equal", needsValue: true },
  { value: "lt", label: "Less than", needsValue: true },
  { value: "lte", label: "Less than or equal", needsValue: true },
  { value: "isEmpty", label: "Is empty", needsValue: false },
  { value: "isNotEmpty", label: "Is not empty", needsValue: false },
];

export function operatorNeedsValue(op: DataGridFilterOperator): boolean {
  return op !== "isEmpty" && op !== "isNotEmpty";
}

function isConditionActive(cond?: DataGridFilterCondition): cond is DataGridFilterCondition {
  if (!cond) return false;
  if (!operatorNeedsValue(cond.operator)) return true;
  return cond.value.trim() !== "";
}

export function isAdvancedFilterActive(filter?: DataGridColumnFilter): boolean {
  if (!filter) return false;
  return isConditionActive(filter.first) || isConditionActive(filter.second);
}

function evaluateCondition(rawValue: unknown, cond: DataGridFilterCondition): boolean {
  const op = cond.operator;
  const isEmpty =
    rawValue === null || rawValue === undefined || String(rawValue).trim() === "";

  if (op === "isEmpty") return isEmpty;
  if (op === "isNotEmpty") return !isEmpty;

  const target = cond.value.trim();
  if (target === "") return true;

  const strVal = isEmpty ? "" : String(rawValue);
  const lowerVal = strVal.toLowerCase();
  const lowerTarget = target.toLowerCase();

  if (op === "contains") return lowerVal.includes(lowerTarget);
  if (op === "notContains") return !lowerVal.includes(lowerTarget);
  if (op === "startsWith") return lowerVal.startsWith(lowerTarget);
  if (op === "endsWith") return lowerVal.endsWith(lowerTarget);

  if (op === "equals" || op === "notEquals") {
    const numVal = Number(rawValue);
    const numTarget = Number(target);
    const numericEqual =
      !isEmpty && !Number.isNaN(numVal) && !Number.isNaN(numTarget) && numVal === numTarget;
    const eq = numericEqual || lowerVal === lowerTarget;
    return op === "equals" ? eq : !eq;
  }

  // Relational comparisons (numeric when both parse, otherwise Date or localeCompare)
  if (isEmpty) return false;
  const numVal = Number(rawValue);
  const numTarget = Number(target);
  let cmp: number;
  if (!Number.isNaN(numVal) && !Number.isNaN(numTarget)) {
    cmp = numVal - numTarget;
  } else if (rawValue instanceof Date) {
    const targetTime = Date.parse(target);
    if (Number.isNaN(targetTime)) return false;
    cmp = rawValue.getTime() - targetTime;
  } else {
    cmp = strVal.localeCompare(target, undefined, { numeric: true, sensitivity: "base" });
  }

  if (op === "gt") return cmp > 0;
  if (op === "gte") return cmp >= 0;
  if (op === "lt") return cmp < 0;
  if (op === "lte") return cmp <= 0;
  return true;
}

export function matchesAdvancedFilter(
  rawValue: unknown,
  filter?: DataGridColumnFilter,
): boolean {
  if (!filter) return true;
  const firstActive = isConditionActive(filter.first);
  const secondActive = isConditionActive(filter.second);
  if (!firstActive && !secondActive) return true;
  if (firstActive && !secondActive) return evaluateCondition(rawValue, filter.first);
  if (!firstActive && secondActive && filter.second) {
    return evaluateCondition(rawValue, filter.second);
  }
  const r1 = evaluateCondition(rawValue, filter.first);
  const r2 = evaluateCondition(rawValue, filter.second!);
  return filter.logic === "or" ? r1 || r2 : r1 && r2;
}

const DEFAULT_FIRST: DataGridFilterCondition = { operator: "contains", value: "" };
const DEFAULT_SECOND: DataGridFilterCondition = { operator: "equals", value: "" };

export interface DataGridFilterPopoverProps {
  label: string;
  filter?: DataGridColumnFilter;
  onApply: (filter: DataGridColumnFilter | undefined) => void;
}

export function DataGridFilterPopover({
  label,
  filter,
  onApply,
}: DataGridFilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const [logic, setLogic] = useState<"and" | "or">(filter?.logic ?? "and");
  const [first, setFirst] = useState<DataGridFilterCondition>(filter?.first ?? DEFAULT_FIRST);
  const [second, setSecond] = useState<DataGridFilterCondition>(filter?.second ?? DEFAULT_SECOND);

  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const active = isAdvancedFilterActive(filter);

  const openPopover = () => {
    setLogic(filter?.logic ?? "and");
    setFirst(filter?.first ?? { ...DEFAULT_FIRST });
    setSecond(filter?.second ?? { ...DEFAULT_SECOND });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !panelRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const handleApply = () => {
    const firstActive = isConditionActive(first);
    const secondActive = isConditionActive(second);
    if (!firstActive && !secondActive) {
      onApply(undefined);
    } else {
      onApply({
        logic,
        first,
        second: secondActive ? second : undefined,
      });
    }
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleClear = () => {
    setLogic("and");
    setFirst({ ...DEFAULT_FIRST });
    setSecond({ ...DEFAULT_SECOND });
    onApply(undefined);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <span className="dx-datagrid__adv-filter">
      <button
        ref={triggerRef}
        type="button"
        className={`dx-datagrid__filter-trigger ${
          active ? "dx-datagrid__filter-trigger--active" : ""
        }`.trim()}
        aria-label={`Filter ${label}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={popoverId}
        onClick={(e) => {
          e.stopPropagation();
          if (open) setOpen(false);
          else openPopover();
        }}
      >
        <Icon name="filter_alt" size={14} />
      </button>
      {open ? (
        <div
          ref={panelRef}
          id={popoverId}
          role="dialog"
          aria-label={`Filter ${label}`}
          className="dx-datagrid__filter-popover"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="dx-datagrid__filter-popover-title">Filter</div>
          <div className="dx-datagrid__filter-popover-body">
            <select
              aria-label={`Operator 1 for ${label}`}
              className="dx-datagrid__filter-popover-select"
              value={first.operator}
              onChange={(e) =>
                setFirst((prev) => ({
                  ...prev,
                  operator: e.target.value as DataGridFilterOperator,
                }))
              }
            >
              {DATA_GRID_FILTER_OPERATORS.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
            {operatorNeedsValue(first.operator) ? (
              <input
                type="text"
                aria-label={`Value 1 for ${label}`}
                className="dx-input dx-datagrid__filter-input"
                placeholder="Value…"
                value={first.value}
                onChange={(e) => setFirst((prev) => ({ ...prev, value: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApply();
                  }
                }}
              />
            ) : null}

            <select
              aria-label={`Logical operator for ${label}`}
              className="dx-datagrid__filter-popover-logic"
              value={logic}
              onChange={(e) => setLogic(e.target.value as "and" | "or")}
            >
              <option value="and">And</option>
              <option value="or">Or</option>
            </select>

            <select
              aria-label={`Operator 2 for ${label}`}
              className="dx-datagrid__filter-popover-select"
              value={second.operator}
              onChange={(e) =>
                setSecond((prev) => ({
                  ...prev,
                  operator: e.target.value as DataGridFilterOperator,
                }))
              }
            >
              {DATA_GRID_FILTER_OPERATORS.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
            {operatorNeedsValue(second.operator) ? (
              <input
                type="text"
                aria-label={`Value 2 for ${label}`}
                className="dx-input dx-datagrid__filter-input"
                placeholder="Value…"
                value={second.value}
                onChange={(e) => setSecond((prev) => ({ ...prev, value: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApply();
                  }
                }}
              />
            ) : null}
          </div>
          <div className="dx-datagrid__filter-popover-footer">
            <Button size="sm" onClick={handleClear}>
              Clear
            </Button>
            <Button size="sm" variant="filled" severity="primary" onClick={handleApply}>
              Apply
            </Button>
          </div>
        </div>
      ) : null}
    </span>
  );
}
