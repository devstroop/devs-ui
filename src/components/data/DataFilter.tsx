import { useEffect, useState, type HTMLAttributes } from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";

export type FilterOperator =
  | "contains"
  | "equals"
  | "notEquals"
  | "startsWith"
  | "endsWith"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "isNull"
  | "isNotNull";

export type LogicalOperator = "and" | "or";

export type DataFilterFieldType = "string" | "number" | "date" | "boolean";

export interface DataFilterField {
  key: string;
  label: string;
  type?: DataFilterFieldType;
}

export interface DataFilterRule {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
  logic?: LogicalOperator;
  rules?: DataFilterRule[];
}

export type DataFilterGroup = DataFilterRule & {
  logic: LogicalOperator;
  rules: DataFilterRule[];
};

export interface DataFilterProps extends HTMLAttributes<HTMLDivElement> {
  fields: DataFilterField[];
  logic: LogicalOperator;
  rules: DataFilterRule[];
  allowGroups?: boolean;
  autoApply?: boolean;
  onLogicChange: (logic: LogicalOperator) => void;
  onRulesChange: (rules: DataFilterRule[]) => void;
  onApply?: (rules: DataFilterRule[], logic: LogicalOperator) => void;
}

const STRING_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "contains", label: "Contains" },
  { value: "equals", label: "Equals" },
  { value: "notEquals", label: "Not equals" },
  { value: "startsWith", label: "Starts with" },
  { value: "endsWith", label: "Ends with" },
  { value: "isNull", label: "Is empty" },
  { value: "isNotNull", label: "Is not empty" },
];

const NUMBER_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "equals", label: "Equals" },
  { value: "notEquals", label: "Not equals" },
  { value: "gt", label: "Greater than" },
  { value: "gte", label: "Greater or equal" },
  { value: "lt", label: "Less than" },
  { value: "lte", label: "Less or equal" },
  { value: "isNull", label: "Is empty" },
  { value: "isNotNull", label: "Is not empty" },
];

const DATE_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "equals", label: "On" },
  { value: "notEquals", label: "Not on" },
  { value: "gt", label: "After" },
  { value: "gte", label: "On or after" },
  { value: "lt", label: "Before" },
  { value: "lte", label: "On or before" },
  { value: "isNull", label: "Is empty" },
  { value: "isNotNull", label: "Is not empty" },
];

const BOOLEAN_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "equals", label: "Is" },
  { value: "notEquals", label: "Is not" },
  { value: "isNull", label: "Is empty" },
  { value: "isNotNull", label: "Is not empty" },
];

function operatorsForType(type: DataFilterFieldType) {
  switch (type) {
    case "number":
      return NUMBER_OPERATORS;
    case "date":
      return DATE_OPERATORS;
    case "boolean":
      return BOOLEAN_OPERATORS;
    default:
      return STRING_OPERATORS;
  }
}

function isUnaryOperator(op: FilterOperator): boolean {
  return op === "isNull" || op === "isNotNull";
}

function isGroupRule(rule: DataFilterRule): rule is DataFilterGroup {
  return Array.isArray(rule.rules);
}

function formatLocalCalendarDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toCalendarDay(val: unknown): string | null {
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? null : formatLocalCalendarDay(val);
  }
  if (typeof val === "number") {
    return Number.isFinite(val) ? formatLocalCalendarDay(new Date(val)) : null;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const ms = Date.parse(trimmed);
    return Number.isNaN(ms) ? null : formatLocalCalendarDay(new Date(ms));
  }
  return null;
}

function parseNumberValue(val: unknown): number {
  if (typeof val === "number") return val;
  if (typeof val === "string" && val.trim() !== "") return Number(val);
  return Number.NaN;
}

function parseBooleanValue(val: unknown): boolean | null {
  if (typeof val === "boolean") return val;
  const s = String(val ?? "").trim().toLowerCase();
  if (s === "true" || s === "1" || s === "yes") return true;
  if (s === "false" || s === "0" || s === "no") return false;
  return null;
}

export function applyDataFilters<T extends Record<string, unknown>>(
  rows: T[],
  rules: DataFilterRule[],
  logic: LogicalOperator,
  fields?: DataFilterField[],
): T[] {
  const fieldTypeMap = new Map(fields?.map((f) => [f.key, f.type ?? "string"]));

  const isRuleActive = (rule: DataFilterRule): boolean => {
    if (isGroupRule(rule)) {
      return rule.rules.some(isRuleActive);
    }
    return isUnaryOperator(rule.operator) || rule.value.trim() !== "";
  };

  const active = rules.filter(isRuleActive);
  if (active.length === 0) return rows;

  const matchesRule = (row: T, rule: DataFilterRule): boolean => {
    if (isGroupRule(rule)) {
      const nestedActive = rule.rules.filter(isRuleActive);
      if (nestedActive.length === 0) return true;
      const groupLogic = rule.logic ?? "and";
      return groupLogic === "and"
        ? nestedActive.every((r) => matchesRule(row, r))
        : nestedActive.some((r) => matchesRule(row, r));
    }

    const raw = row[rule.field];
    const declaredType = fieldTypeMap.get(rule.field);
    const isEmpty = raw === null || raw === undefined || String(raw).trim() === "";

    if (rule.operator === "isNull") return isEmpty;
    if (rule.operator === "isNotNull") return !isEmpty;

    if (declaredType === "boolean" || typeof raw === "boolean") {
      const a = parseBooleanValue(raw);
      const b = parseBooleanValue(rule.value);
      if (a === null || b === null) return false;
      return rule.operator === "notEquals" ? a !== b : a === b;
    }

    if (declaredType === "date" || raw instanceof Date) {
      const dayA = toCalendarDay(raw);
      const dayB = toCalendarDay(rule.value);
      if (!dayA || !dayB) return false;
      switch (rule.operator) {
        case "equals":
          return dayA === dayB;
        case "notEquals":
          return dayA !== dayB;
        case "gt":
          return dayA > dayB;
        case "gte":
          return dayA >= dayB;
        case "lt":
          return dayA < dayB;
        case "lte":
          return dayA <= dayB;
        default:
          return false;
      }
    }

    const isNumeric = declaredType === "number" || typeof raw === "number";
    const str = String(raw ?? "").toLowerCase();
    const target = rule.value.trim().toLowerCase();

    switch (rule.operator) {
      case "contains":
        return str.includes(target);
      case "equals": {
        if (isNumeric) {
          const a = parseNumberValue(raw);
          const b = parseNumberValue(rule.value);
          if (!Number.isNaN(a) && !Number.isNaN(b)) return a === b;
        }
        return str === target;
      }
      case "notEquals": {
        if (isNumeric) {
          const a = parseNumberValue(raw);
          const b = parseNumberValue(rule.value);
          if (!Number.isNaN(a) && !Number.isNaN(b)) return a !== b;
        }
        return str !== target;
      }
      case "startsWith":
        return str.startsWith(target);
      case "endsWith":
        return str.endsWith(target);
      case "gt": {
        const a = parseNumberValue(raw);
        const b = parseNumberValue(rule.value);
        return !Number.isNaN(a) && !Number.isNaN(b) && a > b;
      }
      case "gte": {
        const a = parseNumberValue(raw);
        const b = parseNumberValue(rule.value);
        return !Number.isNaN(a) && !Number.isNaN(b) && a >= b;
      }
      case "lt": {
        const a = parseNumberValue(raw);
        const b = parseNumberValue(rule.value);
        return !Number.isNaN(a) && !Number.isNaN(b) && a < b;
      }
      case "lte": {
        const a = parseNumberValue(raw);
        const b = parseNumberValue(rule.value);
        return !Number.isNaN(a) && !Number.isNaN(b) && a <= b;
      }
    }
  };

  return rows.filter((row) =>
    logic === "and"
      ? active.every((r) => matchesRule(row, r))
      : active.some((r) => matchesRule(row, r)),
  );
}

function makeNewRule(fields: DataFilterField[]): DataFilterRule {
  const first = fields[0];
  const type = first?.type ?? "string";
  const ops = operatorsForType(type);
  return {
    id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    field: first?.key ?? "",
    operator: ops[0].value,
    value: type === "boolean" ? "true" : "",
  };
}

export function DataFilter({
  fields,
  logic,
  rules,
  allowGroups = false,
  autoApply = true,
  onLogicChange,
  onRulesChange,
  onApply,
  className = "",
  style,
  ...rest
}: DataFilterProps) {
  const [draftLogic, setDraftLogic] = useState<LogicalOperator>(logic);
  const [draftRules, setDraftRules] = useState<DataFilterRule[]>(rules);

  useEffect(() => {
    setDraftLogic(logic);
  }, [logic]);

  useEffect(() => {
    setDraftRules(rules);
  }, [rules]);

  const activeLogic = autoApply ? logic : draftLogic;
  const activeRules = autoApply ? rules : draftRules;

  const commitLogic = (next: LogicalOperator) => {
    if (autoApply) onLogicChange(next);
    else setDraftLogic(next);
  };

  const commitRules = (next: DataFilterRule[]) => {
    if (autoApply) onRulesChange(next);
    else setDraftRules(next);
  };

  const getFieldType = (fieldKey: string): DataFilterFieldType =>
    fields.find((f) => f.key === fieldKey)?.type ?? "string";

  const addGroup = (list: DataFilterRule[], setList: (next: DataFilterRule[]) => void) => {
    setList([
      ...list,
      {
        id: `group-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        field: "",
        operator: "equals",
        value: "",
        logic: "and",
        rules: [makeNewRule(fields)],
      },
    ]);
  };

  const renderRuleList = (
    list: DataFilterRule[],
    setList: (next: DataFilterRule[]) => void,
    depth = 0,
  ) => {
    const updateItem = (id: string, patch: Partial<DataFilterRule>) => {
      setList(
        list.map((r) => {
          if (r.id !== id) return r;
          const next = { ...r, ...patch };
          if (patch.field && patch.field !== r.field) {
            const type = getFieldType(patch.field);
            const ops = operatorsForType(type);
            if (!ops.some((op) => op.value === next.operator)) {
              next.operator = ops[0].value;
            }
            if (type === "boolean" && next.value !== "true" && next.value !== "false") {
              next.value = "true";
            }
          }
          return next;
        }),
      );
    };

    const removeItem = (id: string) => {
      setList(list.filter((r) => r.id !== id));
    };

    return list.map((rule) => {
      if (isGroupRule(rule)) {
        return (
          <div key={rule.id} className="ui-datafilter__group">
            <div className="ui-datafilter__group-header">
              <div className="ui-datafilter__logic">
                <span className="ui-datafilter__label">Group</span>
                <select
                  aria-label="Group match logic"
                  className="ui-datafilter__select"
                  value={rule.logic}
                  onChange={(e) =>
                    updateItem(rule.id, { logic: e.target.value as LogicalOperator })
                  }
                >
                  <option value="and">All (AND)</option>
                  <option value="or">Any (OR)</option>
                </select>
              </div>
              <div className="ui-datafilter__actions">
                <Button
                  size="sm"
                  onClick={() =>
                    updateItem(rule.id, {
                      rules: [...rule.rules, makeNewRule(fields)],
                    })
                  }
                >
                  <Icon name="add" size={13} />
                  Add rule
                </Button>
                <Button
                  size="sm"
                  variant="filled" severity="danger"
                  onClick={() => removeItem(rule.id)}
                  aria-label="Remove group"
                >
                  <Icon name="delete" size={13} />
                </Button>
              </div>
            </div>
            {renderRuleList(
              rule.rules,
              (nextChildRules) => updateItem(rule.id, { rules: nextChildRules }),
              depth + 1,
            )}
          </div>
        );
      }

      const fieldType = getFieldType(rule.field);
      const operators = operatorsForType(fieldType);
      const unary = isUnaryOperator(rule.operator);

      return (
        <div key={rule.id} className="ui-datafilter__row">
          <select
            aria-label="Filter field"
            className="ui-datafilter__select"
            value={rule.field}
            onChange={(e) => updateItem(rule.id, { field: e.target.value })}
          >
            {fields.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter operator"
            className="ui-datafilter__select"
            value={rule.operator}
            onChange={(e) => updateItem(rule.id, { operator: e.target.value as FilterOperator })}
          >
            {operators.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
          {!unary ? (
            fieldType === "boolean" ? (
              <select
                aria-label="Filter value"
                className="ui-datafilter__select ui-datafilter__value"
                value={rule.value || "true"}
                onChange={(e) => updateItem(rule.id, { value: e.target.value })}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                type={fieldType === "number" ? "number" : fieldType === "date" ? "date" : "text"}
                aria-label="Filter value"
                value={rule.value}
                onChange={(e) => updateItem(rule.id, { value: e.target.value })}
                placeholder="Value…"
                className="ui-input ui-datafilter__value"
              />
            )
          ) : (
            <span className="ui-datafilter__value" />
          )}
          <Button
            size="sm"
            variant="filled" severity="danger"
            onClick={() => removeItem(rule.id)}
            aria-label="Remove filter"
          >
            <Icon name="delete" size={13} />
          </Button>
        </div>
      );
    });
  };

  return (
    <div className={`ui-datafilter ${className}`.trim()} style={style} {...rest}>
      <div className="ui-datafilter__header">
        <div className="ui-datafilter__logic">
          <span className="ui-datafilter__label">Match</span>
          <select
            aria-label="Match logic"
            className="ui-datafilter__select"
            value={activeLogic}
            onChange={(e) => commitLogic(e.target.value as LogicalOperator)}
          >
            <option value="and">All (AND)</option>
            <option value="or">Any (OR)</option>
          </select>
        </div>
        <div className="ui-datafilter__actions">
          <Button size="sm" onClick={() => commitRules([...activeRules, makeNewRule(fields)])}>
            <Icon name="add" size={13} />
            Add filter
          </Button>
          {allowGroups ? (
            <Button size="sm" onClick={() => addGroup(activeRules, commitRules)}>
              <Icon name="add" size={13} />
              Add group
            </Button>
          ) : null}
        </div>
      </div>

      {renderRuleList(activeRules, commitRules)}

      {!autoApply ? (
        <div className="ui-datafilter__footer">
          <Button
            size="sm"
            onClick={() => {
              setDraftLogic(logic);
              setDraftRules(rules);
            }}
          >
            Reset
          </Button>
          <Button
            size="sm"
            variant="filled" severity="primary"
            onClick={() => {
              onLogicChange(draftLogic);
              onRulesChange(draftRules);
              onApply?.(draftRules, draftLogic);
            }}
          >
            Apply filters
          </Button>
        </div>
      ) : null}
    </div>
  );
}
