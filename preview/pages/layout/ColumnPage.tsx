import {
  Breadcrumb,
  Column,
  Row,
  Stack,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const CELL_STYLE = {
  padding: "12px 8px",
  borderRadius: "var(--dx-radius-md)",
  background: "var(--dx-surface-subtle)",
  border: "1px solid var(--dx-border-hairline)",
  textAlign: "center" as const,
};

const ACCENT_CELL_STYLE = {
  ...CELL_STYLE,
  background: "var(--dx-brand-soft)",
  border: "1px solid var(--dx-brand)",
};

export function ColumnPage() {
  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Column", icon: "view_column" },
              ]}
            />
            <Text as="h1" variant="h2">
              Column
            </Text>
            <Text variant="body2" muted>
              12-column grid item with responsive spans (spanXS..spanXX), track offsets (offsetXS..offsetXX), and visual ordering (orderXS..orderXX).
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="grid-overview" title="12-Column Grid">
              <Row gap={8}>
                {Array.from({ length: 12 }, (_, i) => (
                  <Column key={i} span={1}>
                    <div style={CELL_STYLE}>
                      <Text variant="caption">{i + 1}</Text>
                    </div>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="column-sizes"
              title="Column Sizes"
              description="Assign span from 1 to 12 to divide a Row into equal or asymmetric columns."
            >
              <Stack gap={12}>
                <Row gap={12}>
                  <Column span={12}><div style={CELL_STYLE}><Text variant="body2">span=12</Text></div></Column>
                </Row>
                <Row gap={12}>
                  <Column span={6}><div style={CELL_STYLE}><Text variant="body2">span=6</Text></div></Column>
                  <Column span={6}><div style={CELL_STYLE}><Text variant="body2">span=6</Text></div></Column>
                </Row>
                <Row gap={12}>
                  <Column span={4}><div style={CELL_STYLE}><Text variant="body2">span=4</Text></div></Column>
                  <Column span={4}><div style={CELL_STYLE}><Text variant="body2">span=4</Text></div></Column>
                  <Column span={4}><div style={CELL_STYLE}><Text variant="body2">span=4</Text></div></Column>
                </Row>
                <Row gap={12}>
                  <Column span={3}><div style={CELL_STYLE}><Text variant="body2">span=3</Text></div></Column>
                  <Column span={6}><div style={ACCENT_CELL_STYLE}><Text variant="body2">span=6</Text></div></Column>
                  <Column span={3}><div style={CELL_STYLE}><Text variant="body2">span=3</Text></div></Column>
                </Row>
                <Row gap={12}>
                  <Column span={8}><div style={CELL_STYLE}><Text variant="body2">span=8</Text></div></Column>
                  <Column span={4}><div style={CELL_STYLE}><Text variant="body2">span=4</Text></div></Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="responsive-sizes"
              title="Responsive Sizes"
              description="Resize the viewport to see columns adapt across span, spanSM, spanMD, and spanLG breakpoints."
            >
              <Row gap={12}>
                {[1, 2, 3, 4].map((n) => (
                  <Column key={n} span={12} spanSM={6} spanMD={4} spanLG={3}>
                    <div style={CELL_STYLE}>
                      <Text variant="body2">Col {n}</Text>
                      <Text variant="caption" muted>12 / sm:6 / md:4 / lg:3</Text>
                    </div>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="column-wrapping"
              title="Column Wrapping & RowGap"
              description="When column spans exceed 12, remaining columns wrap cleanly onto subsequent rows."
            >
              <Row gap={12} rowGap={16}>
                <Column span={9}><div style={CELL_STYLE}><Text variant="body2">span=9</Text></div></Column>
                <Column span={4}><div style={ACCENT_CELL_STYLE}><Text variant="body2">span=4 (wraps)</Text></div></Column>
                <Column span={6}><div style={CELL_STYLE}><Text variant="body2">span=6</Text></div></Column>
              </Row>
            </DemoSection>

            <DemoSection
              id="column-offset"
              title="Column Offset & Responsive Offset"
              description="Shift a column right by setting offset (or offsetSM..offsetXX)."
            >
              <Stack gap={12}>
                <Row gap={12}>
                  <Column span={6} offset={3}>
                    <div style={ACCENT_CELL_STYLE}><Text variant="body2">span=6 offset=3</Text></div>
                  </Column>
                </Row>
                <Row gap={12}>
                  <Column span={4} offset={2}>
                    <div style={CELL_STYLE}><Text variant="body2">span=4 offset=2</Text></div>
                  </Column>
                  <Column span={4} offset={8}>
                    <div style={CELL_STYLE}><Text variant="body2">span=4 offset=8</Text></div>
                  </Column>
                </Row>
                <Row gap={12}>
                  <Column span={12} spanMD={4} offset={0} offsetMD={4}>
                    <div style={ACCENT_CELL_STYLE}>
                      <Text variant="body2">span=12 md:4, offset=0 md:4</Text>
                    </div>
                  </Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="column-order"
              title="Column Order & Responsive Order"
              description="Reorder columns visually without changing DOM order using order or orderSM..orderXX."
            >
              <Stack gap={12}>
                <Row gap={12}>
                  <Column span={4} order={3}>
                    <div style={CELL_STYLE}><Text variant="body2">DOM 1 → order=3</Text></div>
                  </Column>
                  <Column span={4} order={1}>
                    <div style={ACCENT_CELL_STYLE}><Text variant="body2">DOM 2 → order=1</Text></div>
                  </Column>
                  <Column span={4} order={2}>
                    <div style={CELL_STYLE}><Text variant="body2">DOM 3 → order=2</Text></div>
                  </Column>
                </Row>
                <Row gap={12}>
                  <Column span={12} spanMD={6} order={2} orderMD={1}>
                    <div style={ACCENT_CELL_STYLE}><Text variant="body2">Primary (order=2, md:order=1)</Text></div>
                  </Column>
                  <Column span={12} spanMD={6} order={1} orderMD={2}>
                    <div style={CELL_STYLE}><Text variant="body2">Secondary (order=1, md:order=2)</Text></div>
                  </Column>
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection id="nested-columns" title="Nested Columns">
              <Row gap={12}>
                <Column span={12} spanMD={4}>
                  <div style={CELL_STYLE}><Text variant="body2">Sidebar (md:4)</Text></div>
                </Column>
                <Column span={12} spanMD={8}>
                  <div style={{ ...CELL_STYLE, textAlign: "left" }}>
                    <Stack gap={8}>
                      <Text variant="caption" muted>Content (md:8)</Text>
                      <Row gap={8}>
                        <Column span={12} spanSM={6}>
                          <div style={ACCENT_CELL_STYLE}><Text variant="body2">Nested sm:6</Text></div>
                        </Column>
                        <Column span={12} spanSM={6}>
                          <div style={ACCENT_CELL_STYLE}><Text variant="body2">Nested sm:6</Text></div>
                        </Column>
                      </Row>
                    </Stack>
                  </div>
                </Column>
              </Row>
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
            { id: "grid-overview", label: "12-Column Grid" },
            { id: "column-sizes", label: "Column Sizes" },
            { id: "responsive-sizes", label: "Responsive Sizes" },
            { id: "column-wrapping", label: "Column Wrapping & RowGap" },
            { id: "column-offset", label: "Column Offset" },
            { id: "column-order", label: "Column Order" },
            { id: "nested-columns", label: "Nested Columns" },
          ]}
        />
      </aside>
    </div>
  );
}
