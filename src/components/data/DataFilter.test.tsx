import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  applyDataFilters,
  DataFilter,
  type DataFilterField,
  type DataFilterRule,
  type LogicalOperator,
} from "./DataFilter.js";

interface RecordItem extends Record<string, unknown> {
  id: string;
  name: string;
  score: number;
  active: boolean;
  created: string;
  tag: string | null;
}

const FIELDS: DataFilterField[] = [
  { key: "name", label: "Name", type: "string" },
  { key: "score", label: "Score", type: "number" },
  { key: "active", label: "Active", type: "boolean" },
  { key: "created", label: "Created", type: "date" },
  { key: "tag", label: "Tag", type: "string" },
];

const DATA: RecordItem[] = [
  { id: "1", name: "Alpha", score: 90, active: true, created: "2026-01-10", tag: "prod" },
  { id: "2", name: "Beta", score: 50, active: false, created: "2026-03-15", tag: null },
  { id: "3", name: "Almanac", score: 75, active: true, created: "2026-06-01", tag: "stage" },
];

describe("applyDataFilters", () => {
  it("handles string, numeric, boolean, date, and unary null operators", () => {
    expect(
      applyDataFilters(DATA, [{ id: "r1", field: "name", operator: "startsWith", value: "al" }], "and", FIELDS).map((d) => d.id),
    ).toEqual(["1", "3"]);

    expect(
      applyDataFilters(DATA, [{ id: "r2", field: "score", operator: "gte", value: "75" }], "and", FIELDS).map((d) => d.id),
    ).toEqual(["1", "3"]);

    expect(
      applyDataFilters(DATA, [{ id: "r3", field: "active", operator: "equals", value: "false" }], "and", FIELDS).map((d) => d.id),
    ).toEqual(["2"]);

    expect(
      applyDataFilters(DATA, [{ id: "r4", field: "created", operator: "gt", value: "2026-02-01" }], "and", FIELDS).map((d) => d.id),
    ).toEqual(["2", "3"]);

    expect(
      applyDataFilters(DATA, [{ id: "r5", field: "tag", operator: "isNull", value: "" }], "and", FIELDS).map((d) => d.id),
    ).toEqual(["2"]);

    expect(
      applyDataFilters(DATA, [{ id: "r6", field: "tag", operator: "isNotNull", value: "" }], "and", FIELDS).map((d) => d.id),
    ).toEqual(["1", "3"]);
  });

  it("evaluates nested filter groups with mixed AND/OR logic", () => {
    const rules: DataFilterRule[] = [
      { id: "r1", field: "active", operator: "equals", value: "true" },
      {
        id: "g1",
        field: "",
        operator: "equals",
        value: "",
        logic: "or",
        rules: [
          { id: "g1-r1", field: "score", operator: "gt", value: "85" },
          { id: "g1-r2", field: "tag", operator: "equals", value: "stage" },
        ],
      },
    ];
    expect(applyDataFilters(DATA, rules, "and", FIELDS).map((d) => d.id)).toEqual(["1", "3"]);
  });
});

describe("DataFilter UI", () => {
  it("adds rules and nested groups in autoApply mode", () => {
    function Harness() {
      const [logic, setLogic] = useState<LogicalOperator>("and");
      const [rules, setRules] = useState<DataFilterRule[]>([]);
      return (
        <DataFilter
          fields={FIELDS}
          logic={logic}
          rules={rules}
          allowGroups
          onLogicChange={setLogic}
          onRulesChange={setRules}
        />
      );
    }

    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: /Add filter/i }));
    expect(screen.getAllByLabelText("Filter field")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: /Add group/i }));
    expect(screen.getByLabelText("Group match logic")).toBeInTheDocument();
    expect(screen.getAllByLabelText("Filter field")).toHaveLength(2);
  });

  it("defers commits until Apply filters is clicked when autoApply is false", () => {
    const onRulesChange = vi.fn();
    const onLogicChange = vi.fn();
    const onApply = vi.fn();

    render(
      <DataFilter
        fields={FIELDS}
        logic="and"
        rules={[]}
        autoApply={false}
        onLogicChange={onLogicChange}
        onRulesChange={onRulesChange}
        onApply={onApply}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Add filter/i }));
    expect(onRulesChange).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Match logic"), { target: { value: "or" } });
    expect(onLogicChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Apply filters" }));
    expect(onLogicChange).toHaveBeenCalledWith("or");
    expect(onRulesChange).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it("supports in/notIn operators, case-sensitive matching, enum options, and clear button", () => {
    expect(
      applyDataFilters(
        DATA,
        [{ id: "r1", field: "name", operator: "startsWith", value: "al" }],
        "and",
        FIELDS,
        { filterCaseSensitivity: "default" },
      ),
    ).toEqual([]);

    expect(
      applyDataFilters(
        DATA,
        [{ id: "r2", field: "tag", operator: "in", value: "prod, stage" }],
        "and",
        FIELDS,
      ).map((d) => d.id),
    ).toEqual(["1", "3"]);

    expect(
      applyDataFilters(
        DATA,
        [{ id: "r3", field: "tag", operator: "notIn", value: "prod" }],
        "and",
        FIELDS,
      ).map((d) => d.id),
    ).toEqual(["2", "3"]);

    const onRulesChange = vi.fn();
    render(
      <DataFilter
        fields={[
          {
            key: "tag",
            label: "Tag",
            options: [
              { value: "prod", label: "Production" },
              { value: "stage", label: "Staging" },
            ],
          },
        ]}
        logic="and"
        rules={[{ id: "r1", field: "tag", operator: "equals", value: "prod" }]}
        showClearButton
        onLogicChange={vi.fn()}
        onRulesChange={onRulesChange}
      />,
    );

    expect(screen.getByRole("option", { name: "Production" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(onRulesChange).toHaveBeenCalledWith([]);
  });
});
