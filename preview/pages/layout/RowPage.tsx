import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Column,
  Row,
  SelectBar,
  Stack,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const DEMO_CELL_STYLE = {
  padding: "12px 16px",
  borderRadius: "var(--dx-radius-md)",
  background: "var(--dx-surface-subtle)",
  border: "1px solid var(--dx-border-hairline)",
  textAlign: "center" as const,
};

const GAP_OPTIONS = [
  { label: "0px", value: 0 },
  { label: "8px", value: 8 },
  { label: "12px", value: 12 },
  { label: "16px", value: 16 },
  { label: "24px", value: 24 },
];

const COLUMNS_OPTIONS = [
  { label: "2 cols", value: 2 },
  { label: "3 cols", value: 3 },
  { label: "4 cols", value: 4 },
  { label: "6 cols", value: 6 },
];

const ALIGN_OPTIONS = [
  { label: "stretch", value: "stretch" },
  { label: "start", value: "start" },
  { label: "center", value: "center" },
  { label: "end", value: "end" },
];

export function RowPage() {
  const [gap, setGap] = useState<number>(12);
  const [rowGap, setRowGap] = useState<number>(16);
  const [columnGap, setColumnGap] = useState<number>(8);
  const [cols, setCols] = useState<number>(3);
  const [align, setAlign] = useState<string>("stretch");
  const [justify, setJustify] = useState<string>("stretch");

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Row", icon: "table_rows" },
              ]}
            />
            <Text as="h1" variant="h2">
              Row
            </Text>
            <Text variant="body2" muted>
              Responsive CSS Grid row container supporting custom column counts, per-breakpoint track overrides, auto-fit sizing, and independent row/column gaps.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="basic-row" title="12-Column Row" bare>
              <Stack gap={12}>
                <Row gap={12}>
                  <Column span={4}>
                    <Card title="Span 4">
                      <Text variant="body2" muted>Edge Ingress</Text>
                    </Card>
                  </Column>
                  <Column span={4}>
                    <Card title="Span 4">
                      <Text variant="body2" muted>Control Plane</Text>
                    </Card>
                  </Column>
                  <Column span={4}>
                    <Card title="Span 4">
                      <Text variant="body2" muted>Origin Agent</Text>
                    </Card>
                  </Column>
                </Row>
                <Row gap={12}>
                  <Column span={3}>
                    <Card title="Span 3">
                      <Text variant="body2" muted>Sidebar</Text>
                    </Card>
                  </Column>
                  <Column span={6}>
                    <Card title="Span 6">
                      <Text variant="body2" muted>Primary Workspace</Text>
                    </Card>
                  </Column>
                  <Column span={3}>
                    <Card title="Span 3">
                      <Text variant="body2" muted>Inspector</Text>
                    </Card>
                  </Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="gap-and-gutters"
              title="Gap, RowGap & ColumnGap"
              description="Configure uniform gap or separate vertical (rowGap) and horizontal (columnGap) gutters."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={16} wrap align="center">
                  <Stack gap={4}>
                    <Text variant="caption" muted>Uniform gap</Text>
                    <SelectBar
                      options={GAP_OPTIONS}
                      value={gap}
                      onChange={(v) => setGap(Number(v))}
                    />
                  </Stack>
                </Stack>
                <Row gap={gap}>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Item 1 (gap={gap})</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Item 2</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Item 3</Text></div></Column>
                  <Column span={6}><div style={DEMO_CELL_STYLE}><Text variant="body2">Item 4</Text></div></Column>
                  <Column span={6}><div style={DEMO_CELL_STYLE}><Text variant="body2">Item 5</Text></div></Column>
                </Row>

                <Stack orientation="horizontal" gap={16} wrap align="center">
                  <Stack gap={4}>
                    <Text variant="caption" muted>rowGap</Text>
                    <SelectBar
                      options={GAP_OPTIONS}
                      value={rowGap}
                      onChange={(v) => setRowGap(Number(v))}
                    />
                  </Stack>
                  <Stack gap={4}>
                    <Text variant="caption" muted>columnGap</Text>
                    <SelectBar
                      options={GAP_OPTIONS}
                      value={columnGap}
                      onChange={(v) => setColumnGap(Number(v))}
                    />
                  </Stack>
                </Stack>
                <Row rowGap={rowGap} columnGap={columnGap}>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">rowGap={rowGap}</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">columnGap={columnGap}</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Cell 3</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Cell 4</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Cell 5</Text></div></Column>
                  <Column span={4}><div style={DEMO_CELL_STYLE}><Text variant="body2">Cell 6</Text></div></Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="columns-per-row"
              title="Columns Per Row & Responsive Columns"
              description="Override the default 12-track grid with columns or responsive columnsXS..columnsXX props."
            >
              <Stack gap={16}>
                <Stack gap={4}>
                  <Text variant="caption" muted>columns</Text>
                  <SelectBar
                    options={COLUMNS_OPTIONS}
                    value={cols}
                    onChange={(v) => setCols(Number(v))}
                  />
                </Stack>
                <Row columns={cols} gap={12}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <Column key={n} span={1}>
                      <div style={DEMO_CELL_STYLE}>
                        <Text variant="body2">Col {n}</Text>
                      </div>
                    </Column>
                  ))}
                </Row>

                <Text variant="caption" muted>
                  Responsive: columns=1, columnsSM=2, columnsMD=3, columnsLG=4
                </Text>
                <Row columns={1} columnsSM={2} columnsMD={3} columnsLG={4} gap={12}>
                  {[1, 2, 3, 4].map((n) => (
                    <Column key={n} span={1}>
                      <div style={DEMO_CELL_STYLE}>
                        <Text variant="body2">Responsive {n}</Text>
                      </div>
                    </Column>
                  ))}
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="auto-fit-row"
              title="Responsive Auto-Fit Row"
              description="Use minColumnWidth to automatically wrap cards as the viewport narrows without explicit breakpoints."
              bare
            >
              <Row minColumnWidth={200} gap={12}>
                <Card title="ap-south">
                  <Text variant="body2" muted>Mumbai PoP</Text>
                </Card>
                <Card title="eu-west">
                  <Text variant="body2" muted>Frankfurt PoP</Text>
                </Card>
                <Card title="us-east">
                  <Text variant="body2" muted>Virginia PoP</Text>
                </Card>
                <Card title="ap-northeast">
                  <Text variant="body2" muted>Tokyo PoP</Text>
                </Card>
              </Row>
            </DemoSection>

            <DemoSection id="nested-rows" title="Nested Rows">
              <Row gap={12}>
                <Column span={4}>
                  <div style={DEMO_CELL_STYLE}>
                    <Text variant="body2">Outer Span 4</Text>
                  </div>
                </Column>
                <Column span={8}>
                  <div style={{ ...DEMO_CELL_STYLE, textAlign: "left" }}>
                    <Stack gap={8}>
                      <Text variant="caption" muted>Outer Span 8 with nested Row</Text>
                      <Row gap={8}>
                        <Column span={6}>
                          <div style={DEMO_CELL_STYLE}><Text variant="body2">Nested 6</Text></div>
                        </Column>
                        <Column span={6}>
                          <div style={DEMO_CELL_STYLE}><Text variant="body2">Nested 6</Text></div>
                        </Column>
                      </Row>
                    </Stack>
                  </div>
                </Column>
              </Row>
            </DemoSection>

            <DemoSection
              id="alignment"
              title="Alignment (align & justify)"
              description="Control alignItems and justifyItems across grid tracks using align and justify."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={16} wrap align="center">
                  <Stack gap={4}>
                    <Text variant="caption" muted>align</Text>
                    <SelectBar
                      options={ALIGN_OPTIONS}
                      value={align}
                      onChange={(v) => setAlign(String(v))}
                    />
                  </Stack>
                  <Stack gap={4}>
                    <Text variant="caption" muted>justify</Text>
                    <SelectBar
                      options={ALIGN_OPTIONS}
                      value={justify}
                      onChange={(v) => setJustify(String(v))}
                    />
                  </Stack>
                </Stack>
                <Row columns={3} gap={12} align={align} justify={justify} style={{ minHeight: 110 }}>
                  <Column span={1}><div style={DEMO_CELL_STYLE}><Text variant="body2">Short</Text></div></Column>
                  <Column span={1}><div style={{ ...DEMO_CELL_STYLE, padding: "24px 16px" }}><Text variant="body2">Taller Cell</Text></div></Column>
                  <Column span={1}><div style={DEMO_CELL_STYLE}><Text variant="body2">Compact</Text></div></Column>
                </Row>
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "basic-row", label: "12-Column Row" },
            { id: "gap-and-gutters", label: "Gap, RowGap & ColumnGap" },
            { id: "columns-per-row", label: "Columns Per Row" },
            { id: "auto-fit-row", label: "Responsive Auto-Fit Row" },
            { id: "nested-rows", label: "Nested Rows" },
            { id: "alignment", label: "Alignment" },
          ]}
        />
      </aside>
    </div>
  );
}
