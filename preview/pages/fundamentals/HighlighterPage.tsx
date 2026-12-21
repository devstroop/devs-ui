import { useMemo, useState } from "react";
import {
  Badge,
  Breadcrumb,
  CheckBox,
  DataGrid,
  Highlighter,
  SelectBar,
  Stack,
  Text,
  TextBox,
  Toc,
  type DataGridColumn,
  type HighlighterFilterOperator,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_TEXT =
  "Devs UI pairs semantic --ui-* tokens with accessible React primitives. Search terms like cafe (matching café), résumé, tokens, or React highlight inline without losing surrounding typography.";

interface PackageRow extends Record<string, unknown> {
  id: string;
  name: string;
  category: string;
  description: string;
}

const PACKAGE_ROWS: PackageRow[] = [
  { id: "1", name: "Highlighter", category: "Fundamentals", description: "Marks matching search terms inline" },
  { id: "2", name: "Shortcut", category: "Fundamentals", description: "Global and scoped keyboard shortcuts" },
  { id: "3", name: "DataGrid", category: "Data", description: "Sortable, filterable tabular data grid" },
  { id: "4", name: "AutoComplete", category: "Forms", description: "Filterable search input with suggestions" },
];

const REGION_ITEMS = [
  "ap-south-1 (Mumbai)",
  "ap-northeast-1 (Tokyo)",
  "eu-west-1 (Ireland)",
  "eu-central-1 (Frankfurt)",
  "us-east-1 (N. Virginia)",
  "us-west-2 (Oregon)",
];

export function HighlighterPage() {
  const [query, setQuery] = useState("tokens cafe");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [ignoreDiacritics, setIgnoreDiacritics] = useState(true);
  const [splitSpaces, setSplitSpaces] = useState(true);
  const [untilNextBoundary, setUntilNextBoundary] = useState(false);
  const [operator, setOperator] = useState<HighlighterFilterOperator>("contains");

  const [listQuery, setListQuery] = useState("ap");
  const [listOp, setListOp] = useState<HighlighterFilterOperator>("startsWith");
  const [gridQuery, setGridQuery] = useState("search");

  const filteredRegions = useMemo(() => {
    const q = listQuery.trim().toLowerCase();
    if (!q) return REGION_ITEMS;
    return REGION_ITEMS.filter((item) => {
      const lower = item.toLowerCase();
      if (listOp === "startsWith") return lower.startsWith(q);
      if (listOp === "endsWith") return lower.endsWith(q);
      return lower.includes(q);
    });
  }, [listQuery, listOp]);

  const filteredRows = useMemo(() => {
    const q = gridQuery.trim().toLowerCase();
    if (!q) return PACKAGE_ROWS;
    return PACKAGE_ROWS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q),
    );
  }, [gridQuery]);

  const gridColumns = useMemo<DataGridColumn<PackageRow>[]>(
    () => [
      {
        key: "name",
        header: "Component",
        render: (row) => <Highlighter text={row.name} search={gridQuery} />,
      },
      {
        key: "category",
        header: "Category",
        render: (row) => <Highlighter text={row.category} search={gridQuery} />,
      },
      {
        key: "description",
        header: "Description",
        render: (row) => <Highlighter text={row.description} search={gridQuery} />,
      },
    ],
    [gridQuery],
  );

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Highlighter", icon: "ink_highlighter" },
              ]}
            />
            <Text as="h1" variant="h2">
              Highlighter
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="interactive" title="Interactive Match & Diacritics">
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <TextBox
                    value={query}
                    onChange={setQuery}
                    placeholder="Enter term(s)…"
                    aria-label="Highlight query"
                  />
                  <CheckBox checked={splitSpaces} onChange={setSplitSpaces} label="Space delimiter" />
                  <CheckBox
                    checked={ignoreDiacritics}
                    onChange={setIgnoreDiacritics}
                    label="Ignore diacritics"
                  />
                  <CheckBox
                    checked={untilNextBoundary}
                    onChange={setUntilNextBoundary}
                    label="Until next boundary"
                  />
                  <CheckBox checked={caseSensitive} onChange={setCaseSensitive} label="Case sensitive" />
                  <CheckBox checked={wholeWord} onChange={setWholeWord} label="Whole word" />
                </Stack>
                <SelectBar
                  value={operator}
                  onChange={(val) => setOperator(val as HighlighterFilterOperator)}
                  options={[
                    { value: "contains", label: "Contains" },
                    { value: "startsWith", label: "StartsWith" },
                    { value: "endsWith", label: "EndsWith" },
                  ]}
                />
                <Text variant="body1">
                  <Highlighter
                    text={SAMPLE_TEXT}
                    search={query}
                    delimiters={splitSpaces ? " " : undefined}
                    filterOperator={operator}
                    ignoreDiacritics={ignoreDiacritics}
                    untilNextBoundary={untilNextBoundary}
                    caseSensitive={caseSensitive}
                    wholeWord={wholeWord}
                  />
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="filter-list"
              title="Filtered List & FilterOperator"
              description="Pair Highlighter's filterOperator with StartsWith, Contains, or EndsWith list filtering."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <TextBox
                    value={listQuery}
                    onChange={setListQuery}
                    placeholder="Filter regions…"
                    aria-label="Filter regions"
                  />
                  <SelectBar
                    value={listOp}
                    onChange={(val) => setListOp(val as HighlighterFilterOperator)}
                    options={[
                      { value: "startsWith", label: "StartsWith" },
                      { value: "contains", label: "Contains" },
                      { value: "endsWith", label: "EndsWith" },
                    ]}
                  />
                </Stack>
                <Stack gap={6}>
                  {filteredRegions.map((region) => (
                    <Text key={region} variant="body2">
                      <Highlighter text={region} search={listQuery} filterOperator={listOp} />
                    </Text>
                  ))}
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="datagrid-search"
              title="DataGrid Search Highlighting"
              description="Highlight matching search terms inside DataGrid cell renderers."
            >
              <Stack gap={12}>
                <div style={{ maxWidth: 280 }}>
                  <TextBox
                    value={gridQuery}
                    onChange={setGridQuery}
                    placeholder="Search components…"
                    aria-label="Search components table"
                  />
                </div>
                <DataGrid
                  rows={filteredRows}
                  getRowKey={(row) => row.id}
                  columns={gridColumns}
                  ariaLabel="Highlighted components"
                />
              </Stack>
            </DemoSection>

            <DemoSection id="custom-render" title="Custom matchStyle, matchRender & maxMatches">
              <Stack gap={12}>
                <Text variant="body1">
                  <Highlighter
                    text={SAMPLE_TEXT}
                    search={["Devs", "React", "tok"]}
                    untilNextBoundary
                    matchStyle={{ textDecoration: "underline" }}
                  />
                </Text>
                <Text variant="body1">
                  <Highlighter
                    text="alpha beta alpha gamma alpha delta"
                    search="alpha"
                    maxMatches={2}
                    matchRender={(matched, idx) => (
                      <Badge key={idx} severity="primary" shade="lighter" pill>
                        {matched} #{idx + 1}
                      </Badge>
                    )}
                  />
                </Text>
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "interactive", label: "Interactive Match & Diacritics" },
            { id: "filter-list", label: "Filtered List & FilterOperator" },
            { id: "datagrid-search", label: "DataGrid Search Highlighting" },
            { id: "custom-render", label: "Custom matchStyle & matchRender" },
          ]}
        />
      </aside>
    </div>
  );
}
