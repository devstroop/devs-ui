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

interface SpaceTokenSpec {
  step: string;
  variable: string;
  value: string;
}

const SPACE_TOKENS: SpaceTokenSpec[] = [
  { step: "0", variable: "—", value: "0" },
  { step: "1", variable: "--dx-space-1", value: "4px" },
  { step: "2", variable: "--dx-space-2", value: "8px" },
  { step: "3", variable: "--dx-space-3", value: "12px" },
  { step: "4", variable: "--dx-space-4", value: "16px" },
  { step: "6", variable: "--dx-space-6", value: "24px" },
];

const SIDES = [
  { code: "", label: "All sides" },
  { code: "t", label: "Top" },
  { code: "r", label: "Right" },
  { code: "b", label: "Bottom" },
  { code: "l", label: "Left" },
  { code: "s", label: "Inline start (RTL-aware)" },
  { code: "e", label: "Inline end (RTL-aware)" },
  { code: "x", label: "Inline (start + end)" },
  { code: "y", label: "Block (top + bottom)" },
];

const AUTO_CLASSES = [
  { cls: ".dx-m-auto", css: "margin: auto;" },
  { cls: ".dx-ms-auto", css: "margin-inline-start: auto;" },
  { cls: ".dx-me-auto", css: "margin-inline-end: auto;" },
  { cls: ".dx-mx-auto", css: "margin-inline: auto;" },
  { cls: ".dx-my-auto", css: "margin-block: auto;" },
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function SpacingPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Spacing", icon: "space_bar" },
              ]}
            />
            <Text as="h1" variant="h2">
              Spacing
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Margin, padding, and gap utility classes backed by <code>--dx-space-*</code> tokens,
              including logical RTL-aware properties. Click any class or variable to copy it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="spacing-scale"
              title="Spacing scale"
              description="Token scale shared by margin (.dx-m*), padding (.dx-p*), and gap (.dx-gap-*) utilities."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Step</TableHeaderCell>
                    <TableHeaderCell>Value</TableHeaderCell>
                    <TableHeaderCell>CSS variable</TableHeaderCell>
                    <TableHeaderCell>Preview</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SPACE_TOKENS.map((item) => (
                    <TableRow key={item.step}>
                      <TableCell>
                        <span className="dx-mono">{item.step}</span>
                      </TableCell>
                      <TableCell>{item.value}</TableCell>
                      <TableCell>
                        {item.variable === "—" ? (
                          <Text variant="caption" muted>
                            —
                          </Text>
                        ) : (
                          <button
                            type="button"
                            className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                            onClick={() => handleCopy(`var(${item.variable})`)}
                            style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                          >
                            {item.variable}
                          </button>
                        )}
                      </TableCell>
                      <TableCell>
                        <div
                          className="dx-bg-primary dx-rounded-sm"
                          style={{
                            width: item.value === "0" ? 2 : item.value,
                            height: 12,
                          }}
                          aria-hidden="true"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </DemoSection>

            <DemoSection
              id="padding-utilities"
              title="Padding"
              description="Visual comparison of .dx-p-* across all available steps."
            >
              <Stack orientation="horizontal" gap={12} wrap align="start">
                {SPACE_TOKENS.map((item) => (
                  <button
                    key={`p-${item.step}`}
                    type="button"
                    className={`dx-border dx-border-color-primary dx-bg-surface-subtle dx-rounded-sm dx-p-${item.step}`}
                    onClick={() => handleCopy(`.dx-p-${item.step}`)}
                    style={{ cursor: "pointer" }}
                    title={`Copy .dx-p-${item.step}`}
                  >
                    <span
                      className="dx-d-inline-block dx-bg-primary dx-color-on-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                      style={{ fontSize: "var(--dx-text-xs)" }}
                    >
                      .dx-p-{item.step} ({item.value})
                    </span>
                  </button>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="margin-utilities"
              title="Margin & auto centering"
              description="Visual comparison of .dx-m-* inside a bordered container, plus auto-margin helpers."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={12} wrap align="start">
                  {SPACE_TOKENS.map((item) => (
                    <div
                      key={`m-${item.step}`}
                      className="dx-border dx-border-color-border-strong dx-bg-surface-subtle dx-rounded-sm"
                    >
                      <button
                        type="button"
                        className={`dx-border-0 dx-bg-secondary dx-color-on-secondary dx-mono dx-px-2 dx-py-1 dx-rounded-sm dx-m-${item.step}`}
                        onClick={() => handleCopy(`.dx-m-${item.step}`)}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        title={`Copy .dx-m-${item.step}`}
                      >
                        .dx-m-{item.step} ({item.value})
                      </button>
                    </div>
                  ))}
                </Stack>

                <Table striped density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHeaderCell>CSS class</TableHeaderCell>
                      <TableHeaderCell>Declaration</TableHeaderCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AUTO_CLASSES.map((item) => (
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
              id="gap-utilities"
              title="Gap"
              description="Flex and grid spacing helpers using .dx-gap-*."
            >
              <Stack gap={12}>
                {SPACE_TOKENS.map((item) => (
                  <Stack key={`gap-${item.step}`} gap={4}>
                    <button
                      type="button"
                      className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                      onClick={() => handleCopy(`.dx-gap-${item.step}`)}
                      style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)", width: "fit-content" }}
                    >
                      .dx-gap-{item.step} ({item.value})
                    </button>
                    <div className={`dx-d-flex dx-flex-wrap dx-gap-${item.step}`}>
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="dx-bg-primary dx-color-on-primary dx-px-2 dx-py-1 dx-rounded-sm dx-mono"
                          style={{ fontSize: "var(--dx-text-xs)" }}
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="directional-matrix"
              title="Directional & logical prefixes"
              description="Combine m (margin) or p (padding) with any side prefix and step {0, 1, 2, 3, 4, 6}."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Side</TableHeaderCell>
                    <TableHeaderCell>Margin pattern</TableHeaderCell>
                    <TableHeaderCell>Padding pattern</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SIDES.map((side) => (
                    <TableRow key={side.label}>
                      <TableCell>{side.label}</TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          .dx-m{side.code}-&#123;0|1|2|3|4|6&#125;
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          .dx-p{side.code}-&#123;0|1|2|3|4|6&#125;
                        </span>
                      </TableCell>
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
            { id: "spacing-scale", label: "Spacing scale" },
            { id: "padding-utilities", label: "Padding" },
            { id: "margin-utilities", label: "Margin & auto centering" },
            { id: "gap-utilities", label: "Gap" },
            { id: "directional-matrix", label: "Directional prefixes" },
          ]}
        />
      </aside>
    </div>
  );
}
