import {
  Breadcrumb,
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

const DISPLAY_CLASSES = [
  { cls: ".dx-d-none", css: "display: none;" },
  { cls: ".dx-d-inline", css: "display: inline;" },
  { cls: ".dx-d-inline-block", css: "display: inline-block;" },
  { cls: ".dx-d-block", css: "display: block;" },
  { cls: ".dx-d-flex", css: "display: flex;" },
  { cls: ".dx-d-inline-flex", css: "display: inline-flex;" },
  { cls: ".dx-d-grid", css: "display: grid;" },
];

const FLEX_CLASSES = [
  { cls: ".dx-flex-row", css: "flex-direction: row;" },
  { cls: ".dx-flex-column", css: "flex-direction: column;" },
  { cls: ".dx-flex-row-reverse", css: "flex-direction: row-reverse;" },
  { cls: ".dx-flex-column-reverse", css: "flex-direction: column-reverse;" },
  { cls: ".dx-flex-wrap", css: "flex-wrap: wrap;" },
  { cls: ".dx-flex-nowrap", css: "flex-wrap: nowrap;" },
  { cls: ".dx-flex-1", css: "flex: 1 1 0%;" },
  { cls: ".dx-flex-grow-0", css: "flex-grow: 0;" },
  { cls: ".dx-flex-grow-1", css: "flex-grow: 1;" },
  { cls: ".dx-flex-shrink-0", css: "flex-shrink: 0;" },
];

const ALIGN_CLASSES = [
  "dx-items-start",
  "dx-items-center",
  "dx-items-end",
  "dx-items-stretch",
  "dx-items-baseline",
];

const JUSTIFY_CLASSES = [
  "dx-justify-start",
  "dx-justify-center",
  "dx-justify-end",
  "dx-justify-between",
  "dx-justify-around",
  "dx-justify-evenly",
];

const TEXT_ALIGN_CLASSES = [
  { cls: ".dx-text-start", css: "text-align: start;" },
  { cls: ".dx-text-center", css: "text-align: center;" },
  { cls: ".dx-text-end", css: "text-align: end;" },
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function DisplayPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Display", icon: "visibility" },
              ]}
            />
            <Text as="h1" variant="h2">
              Display
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Utility classes for CSS <code>display</code>, flexbox direction/alignment, and logical
              text alignment. Click any class to copy it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="display-classes"
              title="Display values"
              description="Toggle element layout behavior with .dx-d-* utilities."
            >
              <Stack gap={16}>
                <div className="dx-p-3 dx-bg-surface-subtle dx-rounded-sm dx-border">
                  <span className="dx-d-inline dx-bg-primary dx-color-on-primary dx-px-2 dx-py-1 dx-rounded-sm dx-me-2 dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                    .dx-d-inline
                  </span>
                  <span className="dx-d-inline-block dx-bg-secondary dx-color-on-secondary dx-px-2 dx-py-1 dx-rounded-sm dx-me-2 dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                    .dx-d-inline-block
                  </span>
                  <div className="dx-d-block dx-bg-info dx-color-on-info dx-px-2 dx-py-1 dx-rounded-sm dx-mt-2 dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                    .dx-d-block (full width)
                  </div>
                </div>

                <Table striped density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHeaderCell>CSS class</TableHeaderCell>
                      <TableHeaderCell>Declaration</TableHeaderCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DISPLAY_CLASSES.map((item) => (
                      <TableRow key={item.cls}>
                        <TableCell>
                          <button
                            type="button"
                            className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                            onClick={() => handleCopy(item.cls)}
                            style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                          >
                            {item.cls}
                          </button>
                        </TableCell>
                        <TableCell>
                          <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                            {item.css}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Stack>
            </DemoSection>

            <DemoSection
              id="flex-direction"
              title="Flex direction, wrap & sizing"
              description="Control flex container flow and child growth/shrink behavior."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>CSS class</TableHeaderCell>
                    <TableHeaderCell>Declaration</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {FLEX_CLASSES.map((item) => (
                    <TableRow key={item.cls}>
                      <TableCell>
                        <button
                          type="button"
                          className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                          onClick={() => handleCopy(item.cls)}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          {item.cls}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          {item.css}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DemoSection>

            <DemoSection
              id="justify-content"
              title="Justify content"
              description="Distribute flex items along the main axis with .dx-justify-*."
            >
              <Stack gap={12}>
                {JUSTIFY_CLASSES.map((cls) => (
                  <Stack key={cls} gap={4}>
                    <button
                      type="button"
                      className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                      onClick={() => handleCopy(`.${cls}`)}
                      style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)", width: "fit-content" }}
                    >
                      .{cls}
                    </button>
                    <div className={`dx-d-flex dx-gap-2 dx-p-2 dx-border dx-rounded-sm dx-bg-surface-subtle ${cls}`}>
                      {["A", "B", "C"].map((label) => (
                        <div
                          key={label}
                          className="dx-bg-primary dx-color-on-primary dx-px-3 dx-py-1 dx-rounded-sm dx-mono"
                          style={{ fontSize: "var(--dx-text-xs)" }}
                        >
                          {label}
                        </div>
                      ))}
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="align-items"
              title="Align items"
              description="Align flex items along the cross axis with .dx-items-*."
            >
              <Stack gap={12}>
                {ALIGN_CLASSES.map((cls) => (
                  <Stack key={cls} gap={4}>
                    <button
                      type="button"
                      className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                      onClick={() => handleCopy(`.${cls}`)}
                      style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)", width: "fit-content" }}
                    >
                      .{cls}
                    </button>
                    <div
                      className={`dx-d-flex dx-gap-2 dx-p-2 dx-border dx-rounded-sm dx-bg-surface-subtle ${cls}`}
                      style={{ minHeight: 64 }}
                    >
                      <div className="dx-bg-primary dx-color-on-primary dx-px-3 dx-py-1 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                        Short
                      </div>
                      <div className="dx-bg-secondary dx-color-on-secondary dx-px-3 dx-py-3 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                        Tall
                      </div>
                      <div className="dx-bg-primary dx-color-on-primary dx-px-3 dx-py-2 dx-rounded-sm dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                        Mid
                      </div>
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="text-align"
              title="Text alignment"
              description="Logical text alignment helpers that adapt automatically in RTL layouts."
            >
              <Stack gap={8}>
                {TEXT_ALIGN_CLASSES.map((item) => (
                  <button
                    key={item.cls}
                    type="button"
                    className={`dx-w-100 dx-p-2 dx-border dx-rounded-sm dx-bg-surface-subtle dx-color-ink-primary dx-mono ${item.cls.slice(1)}`}
                    onClick={() => handleCopy(item.cls)}
                    style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                  >
                    {item.cls} ({item.css})
                  </button>
                ))}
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
            { id: "display-classes", label: "Display values" },
            { id: "flex-direction", label: "Flex direction & wrap" },
            { id: "justify-content", label: "Justify content" },
            { id: "align-items", label: "Align items" },
            { id: "text-align", label: "Text alignment" },
          ]}
        />
      </aside>
    </div>
  );
}
