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
  | "in"
  | "notIn"
  | "isNull"
  | "isNotNull";

export type LogicalOperator = "and" | "or";

export type DataFilterFieldType = "string" | "number" | "date" | "boolean";

export type DataFilterCaseSensitivity = "default" | "caseInsensitive";

export interface DataFilterOption {
  value: string;
  label: string;
}

export interface DataFilterField {
  key: string;
  label: string;
  type?: DataFilterFieldType;
  /** Optional enum/select choices for the value editor. */
  options?: DataFilterOption[];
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

export interface DataFilterApplyOptions {
  filterCaseSensitivity?: DataFilterCaseSensitivity;
}

export interface DataFilterProps extends HTMLAttributes<HTMLDivElement> {
  fields: DataFilterField[];
  logic: LogicalOperator;
  rules: DataFilterRule[];
  allowGroups?: boolean;
  autoApply?: boolean;
  filterCaseSensitivity?: DataFilterCaseSensitivity;
  uniqueFilters?: boolean;
  filterDateFormat?: string;
  showClearButton?: boolean;
  matchLabel?: string;
  groupLabel?: string;
  andOperatorText?: string;
  orOperatorText?: string;
  addFilterText?: string;
  addFilterGroupText?: string;
  addRuleText?: string;
  applyFilterText?: string;
  resetFilterText?: string;
  clearFilterText?: string;
  filterValuePlaceholder?: string;
  removeFilterAriaLabel?: string;
  removeGroupAriaLabel?: string;
  operatorLabels?: Partial<Record<FilterOperator, string>>;
  onLogicChange: (logic: LogicalOperator) => void;
  onRulesChange: (rules: DataFilterRule[]) => void;
  onApply?: (rules: DataFilterRule[], logic: LogicalOperator) => void;
  onClear?: () => void;
}

const STRING_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "contains", label: "Contains" },
  { value: "equals", label: "Equals" },
  { value: "notEquals", label: "Not equals" },
  { value: "startsWith", label: "Starts with" },
  { value: "endsWith", label: "Ends with" },
  { value: "in", label: "In" },
  { value: "notIn", label: "Not in" },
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
  { value: "in", label: "In" },
  { value: "notIn", label: "Not in" },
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

const ENUM_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "equals", label: "Equals" },
  { value: "notEquals", label: "Not equals" },
  { value: "in", label: "In" },
  { value: "notIn", label: "Not in" },
  { value: "isNull", label: "Is empty" },
  { value: "isNotNull", label: "Is not empty" },
];

function operatorsForField(field?: DataFilterField) {
  if (field?.options && field.options.length > 0) return ENUM_OPERATORS;
  switch (field?.type ?? "string") {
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

function isMultiValueOperator(op: FilterOperator): boolean {
  return op === "in" || op === "notIn";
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

function splitMultiValues(value: string): string[] {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
}

export function applyDataFilters<T extends Record<string, unknown>>(
  rows: T[],
  rules: DataFilterRule[],
  logic: LogicalOperator,
  fields?: DataFilterField[],
  options?: DataFilterApplyOptions,
): T[] {
  const fieldTypeMap = new Map(fields?.map((f) => [f.key, f.type ?? "string"]));
  const caseSensitive = options?.filterCaseSensitivity === "default";

  const normalizeStr = (s: string) => (caseSensitive ? s : s.toLowerCase());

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

    if (rule.operator === "in" || rule.operator === "notIn") {
      const targets = splitMultiValues(rule.value);
      if (targets.length === 0) return true;
      const isNumeric = declaredType === "number" || typeof raw === "number";
      const matched = targets.some((t) => {
        if (isNumeric) {
          const a = parseNumberValue(raw);
          const b = parseNumberValue(t);
          if (!Number.isNaN(a) && !Number.isNaN(b)) return a === b;
        }
        return normalizeStr(String(raw ?? "")) === normalizeStr(t);
      });
      return rule.operator === "in" ? matched : !matched;
    }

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
    const str = normalizeStr(String(raw ?? ""));
    const target = normalizeStr(rule.value.trim());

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

function makeNewRule(fields: DataFilterField[], usedKeys?: Set<string>): DataFilterRule {
  const first =
    (usedKeys ? fields.find((f) => !usedKeys.has(f.key)) : undefined) ?? fields[0];
  const type = first?.type ?? "string";
  const ops = operatorsForField(first);
  const initialValue =
    first?.options && first.options.length > 0
      ? first.options[0].value
      : type === "boolean"
        ? "true"
        : "";
  return {
    id: `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    field: first?.key ?? "",
    operator: ops[0].value,
    value: initialValue,
  };
}

export function DataFilter({
  fields,
  logic,
  rules,
  allowGroups = false,
  autoApply = true,
  filterCaseSensitivity,
  uniqueFilters = false,
  filterDateFormat,
  showClearButton = false,
  matchLabel = "Match",
  groupLabel = "Group",
  andOperatorText = "All (AND)",
  orOperatorText = "Any (OR)",
  addFilterText = "Add filter",
  addFilterGroupText = "Add group",
  addRuleText = "Add rule",
  applyFilterText = "Apply filters",
  resetFilterText = "Reset",
  clearFilterText = "Clear",
  filterValuePlaceholder = "Value…",
  removeFilterAriaLabel = "Remove filter",
  removeGroupAriaLabel = "Remove group",
  operatorLabels,
  onLogicChange,
  onRulesChange,
  onApply,
  onClear,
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

  const getField = (fieldKey: string): DataFilterField | undefined =>
    fields.find((f) => f.key === fieldKey);

  const getOperatorLabel = (op: FilterOperator, fallback: string) =>
    operatorLabels?.[op] ?? fallback;

  const collectUsedKeys = (list: DataFilterRule[]): Set<string> =>
    new Set(list.filter((r) => !isGroupRule(r)).map((r) => r.field));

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

  const handleClearAll = () => {
    if (autoApply) {
      onRulesChange([]);
    } else {
      setDraftRules([]);
      onRulesChange([]);
      onApply?.([], draftLogic);
    }
    onClear?.();
  };

  const renderRuleList = (
    list: DataFilterRule[],
    setList: (next: DataFilterRule[]) => void,
    depth = 0,
  ) => {
    const usedKeys = uniqueFilters ? collectUsedKeys(list) : undefined;

    const updateItem = (id: string, patch: Partial<DataFilterRule>) => {
      setList(
        list.map((r) => {
          if (r.id !== id) return r;
          const next = { ...r, ...patch };
          if (patch.field && patch.field !== r.field) {
            const targetField = getField(patch.field);
            const type = targetField?.type ?? "string";
            const ops = operatorsForField(targetField);
            if (!ops.some((op) => op.value === next.operator)) {
              next.operator = ops[0].value;
            }
            if (targetField?.options && targetField.options.length > 0) {
              next.value = targetField.options[0].value;
            } else if (type === "boolean" && next.value !== "true" && next.value !== "false") {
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
        const groupUsed = uniqueFilters ? collectUsedKeys(rule.rules) : undefined;
        const canAddToGroup = !uniqueFilters || (groupUsed?.size ?? 0) < fields.length;

        return (
          <div key={rule.id} className="dx-datafilter__group">
            <div className="dx-datafilter__group-header">
              <div className="dx-datafilter__logic">
                <span className="dx-datafilter__label">{groupLabel}</span>
                <select
                  aria-label="Group match logic"
                  className="dx-datafilter__select"
                  value={rule.logic}
                  onChange={(e) =>
                    updateItem(rule.id, { logic: e.target.value as LogicalOperator })
                  }
                >
                  <option value="and">{andOperatorText}</option>
                  <option value="or">{orOperatorText}</option>
                </select>
              </div>
              <div className="dx-datafilter__actions">
                <Button
                  size="sm"
                  disabled={!canAddToGroup}
                  onClick={() =>
                    updateItem(rule.id, {
                      rules: [...rule.rules, makeNewRule(fields, groupUsed)],
                    })
                  }
                >
                  <Icon name="add" size={13} />
                  {addRuleText}
                </Button>
                <Button
                  size="sm"
                  variant="filled"
                  severity="danger"
                  onClick={() => removeItem(rule.id)}
                  aria-label={removeGroupAriaLabel}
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

      const fieldDef = getField(rule.field);
      const fieldType = fieldDef?.type ?? "string";
      const operators = operatorsForField(fieldDef);
      const unary = isUnaryOperator(rule.operator);
      const multiVal = isMultiValueOperator(rule.operator);
      const availableFields = uniqueFilters
        ? fields.filter((f) => f.key === rule.field || !usedKeys?.has(f.key))
        : fields;

      return (
        <div key={rule.id} className="dx-datafilter__row">
          <select
            aria-label="Filter field"
            className="dx-datafilter__select"
            value={rule.field}
            onChange={(e) => updateItem(rule.id, { field: e.target.value })}
          >
            {availableFields.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter operator"
            className="dx-datafilter__select"
            value={rule.operator}
            onChange={(e) => updateItem(rule.id, { operator: e.target.value as FilterOperator })}
          >
            {operators.map((op) => (
              <option key={op.value} value={op.value}>
                {getOperatorLabel(op.value, op.label)}
              </option>
            ))}
          </select>
          {!unary ? (
            fieldDef?.options && fieldDef.options.length > 0 ? (
              multiVal ? (
                <div className="dx-datafilter__multi-options dx-datafilter__value" role="group" aria-label="Filter values">
                  {fieldDef.options.map((opt) => {
                    const selectedVals = splitMultiValues(rule.value);
                    const checked = selectedVals.includes(opt.value);
                    return (
                      <label key={opt.value} className="dx-datafilter__option-chip">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const nextVals = checked
                              ? selectedVals.filter((v) => v !== opt.value)
                              : [...selectedVals, opt.value];
                            updateItem(rule.id, { value: nextVals.join(",") });
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <select
                  aria-label="Filter value"
                  className="dx-datafilter__select dx-datafilter__value"
                  value={rule.value || fieldDef.options[0].value}
                  onChange={(e) => updateItem(rule.id, { value: e.target.value })}
                >
                  {fieldDef.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )
            ) : fieldType === "boolean" ? (
              <select
                aria-label="Filter value"
                className="dx-datafilter__select dx-datafilter__value"
                value={rule.value || "true"}
                onChange={(e) => updateItem(rule.id, { value: e.target.value })}
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                type={
                  multiVal
                    ? "text"
                    : fieldType === "number"
                      ? "number"
                      : fieldType === "date"
                        ? "date"
                        : "text"
                }
                aria-label="Filter value"
                value={rule.value}
                onChange={(e) => updateItem(rule.id, { value: e.target.value })}
                placeholder={
                  multiVal
                    ? "Comma-separated values…"
                    : fieldType === "date" && filterDateFormat
                      ? filterDateFormat
                      : filterValuePlaceholder
                }
                className="dx-input dx-datafilter__value"
              />
            )
          ) : (
            <span className="dx-datafilter__value" />
          )}
          <Button
            size="sm"
            variant="filled"
            severity="danger"
            onClick={() => removeItem(rule.id)}
            aria-label={removeFilterAriaLabel}
          >
            <Icon name="delete" size={13} />
          </Button>
        </div>
      );
    });
  };

  const rootUsedKeys = uniqueFilters ? collectUsedKeys(activeRules) : undefined;
  const canAddRootFilter = !uniqueFilters || (rootUsedKeys?.size ?? 0) < fields.length;

  return (
    <div
      className={`dx-datafilter ${className}`.trim()}
      data-case-sensitivity={filterCaseSensitivity}
      style={style}
      {...rest}
    >
      <div className="dx-datafilter__header">
        <div className="dx-datafilter__logic">
          <span className="dx-datafilter__label">{matchLabel}</span>
          <select
            aria-label="Match logic"
            className="dx-datafilter__select"
            value={activeLogic}
            onChange={(e) => commitLogic(e.target.value as LogicalOperator)}
          >
            <option value="and">{andOperatorText}</option>
            <option value="or">{orOperatorText}</option>
          </select>
        </div>
        <div className="dx-datafilter__actions">
          <Button
            size="sm"
            disabled={!canAddRootFilter}
            onClick={() => commitRules([...activeRules, makeNewRule(fields, rootUsedKeys)])}
          >
            <Icon name="add" size={13} />
            {addFilterText}
          </Button>
          {allowGroups ? (
            <Button size="sm" onClick={() => addGroup(activeRules, commitRules)}>
              <Icon name="add" size={13} />
              {addFilterGroupText}
            </Button>
          ) : null}
          {showClearButton && activeRules.length > 0 ? (
            <Button size="sm" variant="text" onClick={handleClearAll}>
              <Icon name="clear_all" size={13} />
              {clearFilterText}
            </Button>
          ) : null}
        </div>
      </div>

      {renderRuleList(activeRules, commitRules)}

      {!autoApply ? (
        <div className="dx-datafilter__footer">
          <Button
            size="sm"
            onClick={() => {
              setDraftLogic(logic);
              setDraftRules(rules);
            }}
          >
            {resetFilterText}
          </Button>
          <Button
            size="sm"
            variant="filled"
            severity="primary"
            onClick={() => {
              onLogicChange(draftLogic);
              onRulesChange(draftRules);
              onApply?.(draftRules, draftLogic);
            }}
          >
            {applyFilterText}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
