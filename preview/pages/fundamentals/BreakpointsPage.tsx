import {
  Breadcrumb,
  Column,
  Row,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

interface BreakpointSpec {
  name: string;
  infix: string;
  range: string;
  mediaQuery: string;
  columnProp: string;
}

const BREAKPOINTS: BreakpointSpec[] = [
  {
    name: "Extra small",
    infix: "xs",
    range: "< 576px",
    mediaQuery: "Default (mobile-first)",
    columnProp: "span / spanXS",
  },
  {
    name: "Small",
    infix: "sm",
    range: ">= 576px",
    mediaQuery: "@media (min-width: 576px)",
    columnProp: "spanSM",
  },
  {
    name: "Medium",
    infix: "md",
    range: ">= 768px",
    mediaQuery: "@media (min-width: 768px)",
    columnProp: "spanMD",
  },
  {
    name: "Large",
    infix: "lg",
    range: ">= 992px",
    mediaQuery: "@media (min-width: 992px)",
    columnProp: "spanLG",
  },
  {
    name: "Extra large",
    infix: "xl",
    range: ">= 1200px",
    mediaQuery: "@media (min-width: 1200px)",
    columnProp: "spanXL",
  },
  {
    name: "Extra extra large",
    infix: "xx",
    range: ">= 1400px",
    mediaQuery: "@media (min-width: 1400px)",
    columnProp: "spanXX",
  },
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function BreakpointsPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Breakpoints", icon: "devices_other" },
              ]}
            />
            <Text as="h1" variant="h2">
              Breakpoints
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Mobile-first responsive breakpoints used across <code>Row</code>, <code>Column</code>,
              and layout stylesheets. Click any media query or prop name to copy it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="breakpoint-table"
              title="Available breakpoints"
              description="Six standard breakpoints aligned with _layout.scss and Column responsive props."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Breakpoint</TableHeaderCell>
                    <TableHeaderCell>Infix</TableHeaderCell>
                    <TableHeaderCell>Dimensions</TableHeaderCell>
                    <TableHeaderCell>Media query</TableHeaderCell>
                    <TableHeaderCell>Column prop</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {BREAKPOINTS.map((bp) => (
                    <TableRow key={bp.infix}>
                      <TableCell>{bp.name}</TableCell>
                      <TableCell>
                        <span className="dx-mono">{bp.infix}</span>
                      </TableCell>
                      <TableCell>{bp.range}</TableCell>
                      <TableCell>
                        <button
                          type="button"
                          className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                          onClick={() => handleCopy(bp.mediaQuery)}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          {bp.mediaQuery}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          {bp.columnProp}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DemoSection>

            <DemoSection
              id="responsive-grid-demo"
              title="Responsive Column example"
              description="Resize the viewport to watch these cards reflow across xs (1 col), sm (2 cols), md (3 cols), and xl (4 cols)."
            >
              <Row gap={12}>
                {[1, 2, 3, 4].map((idx) => (
                  <Column key={idx} span={12} spanSM={6} spanMD={4} spanXL={3}>
                    <div
                      className="dx-p-3 dx-border dx-border-color-primary dx-bg-surface-subtle dx-rounded-sm dx-text-center dx-mono"
                      style={{ fontSize: "var(--dx-text-xs)" }}
                    >
                      Col {idx} (12 / sm:6 / md:4 / xl:3)
                    </div>
                  </Column>
                ))}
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
            { id: "breakpoint-table", label: "Available breakpoints" },
            { id: "responsive-grid-demo", label: "Responsive Column example" },
          ]}
        />
      </aside>
    </div>
  );
}
