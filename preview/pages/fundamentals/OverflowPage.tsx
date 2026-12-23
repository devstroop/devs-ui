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

const OVERFLOW_OPTIONS = [
  {
    cls: "dx-overflow-auto",
    css: "overflow: auto;",
    note: "Shows scrollbars only when content exceeds the container bounds.",
  },
  {
    cls: "dx-overflow-hidden",
    css: "overflow: hidden;",
    note: "Clips overflowing content without rendering scrollbars.",
  },
  {
    cls: "dx-overflow-visible",
    css: "overflow: visible;",
    note: "Allows overflowing content to extend outside the container box.",
  },
];

const SAMPLE_TEXT =
  "Overflow utility classes control how content behaves when it exceeds the fixed dimensions of its parent container. Switch between auto, hidden, and visible depending on whether scrolling, clipping, or bleed-through is needed.";

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function OverflowPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Overflow", icon: "fit_screen" },
              ]}
            />
            <Text as="h1" variant="h2">
              Overflow
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Shorthand overflow utilities from <code>utilities.scss</code>. Click any class to copy
              it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="overflow-examples"
              title="Examples"
              description="Each box has a fixed 112px height to demonstrate clipping, scrolling, and visible overflow."
            >
              <Row gap={16}>
                {OVERFLOW_OPTIONS.map((item) => (
                  <Column key={item.cls} span={12} spanMD={4}>
                    <Stack gap={8}>
                      <button
                        type="button"
                        className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                        onClick={() => handleCopy(`.${item.cls}`)}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)", width: "fit-content" }}
                      >
                        .{item.cls}
                      </button>
                      <div
                        className={`dx-border dx-border-color-border-strong dx-rounded-sm dx-p-3 dx-bg-surface-card ${item.cls}`}
                        style={{ height: 112 }}
                      >
                        <Text variant="body2" as="p">
                          {SAMPLE_TEXT}
                        </Text>
                      </div>
                    </Stack>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="overflow-reference"
              title="Reference"
              description="Available overflow utility classes."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>CSS class</TableHeaderCell>
                    <TableHeaderCell>Declaration</TableHeaderCell>
                    <TableHeaderCell>Behavior</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {OVERFLOW_OPTIONS.map((item) => (
                    <TableRow key={item.cls}>
                      <TableCell>
                        <button
                          type="button"
                          className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                          onClick={() => handleCopy(`.${item.cls}`)}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          .{item.cls}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          {item.css}
                        </span>
                      </TableCell>
                      <TableCell>{item.note}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
            { id: "overflow-examples", label: "Examples" },
            { id: "overflow-reference", label: "Reference" },
          ]}
        />
      </aside>
    </div>
  );
}
