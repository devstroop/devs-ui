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

interface RadiusSpec {
  value: string;
  className: string;
  variable: string;
}

const RADIUS_SPECS: RadiusSpec[] = [
  { value: "0", className: ".dx-rounded-0", variable: "—" },
  { value: "4px (default)", className: ".dx-rounded-sm", variable: "--dx-radius-sm" },
  { value: "8px (default)", className: ".dx-rounded-md", variable: "--dx-radius-md" },
  { value: "12px (default)", className: ".dx-rounded-lg", variable: "--dx-radius-lg" },
  { value: "9999px", className: ".dx-rounded-pill", variable: "--dx-radius-pill" },
];

const ADD_BORDER_CLASSES = [
  "dx-border",
  "dx-border-0",
  "dx-border-top",
  "dx-border-right",
  "dx-border-bottom",
  "dx-border-left",
  "dx-border-start",
  "dx-border-end",
];

const REMOVE_BORDER_CLASSES = [
  "dx-border-top-0",
  "dx-border-right-0",
  "dx-border-bottom-0",
  "dx-border-left-0",
  "dx-border-start-0",
  "dx-border-end-0",
];

const BORDER_TONE_CLASSES = [
  "primary",
  "secondary",
  "base",
  "info",
  "success",
  "warning",
  "danger",
  "light",
  "dark",
] as const;

const SERIES_TOKENS = Array.from({ length: 12 }, (_, idx) => `series-${idx + 1}`);

const BORDER_COLOR_TOKENS = [
  "border-hairline",
  "border-strong",
  "ink-muted",
  "ink-secondary",
  "ink-heading",
  "ink-primary",
  "base",
  "base-lighter",
  "base-light",
  "base-dark",
  "base-darker",
  "primary",
  "primary-lighter",
  "primary-light",
  "primary-dark",
  "primary-darker",
  "secondary",
  "secondary-lighter",
  "secondary-light",
  "secondary-dark",
  "secondary-darker",
  "info",
  "info-lighter",
  "info-light",
  "info-dark",
  "info-darker",
  "success",
  "success-lighter",
  "success-light",
  "success-dark",
  "success-darker",
  "warning",
  "warning-lighter",
  "warning-light",
  "warning-dark",
  "warning-darker",
  "danger",
  "danger-lighter",
  "danger-light",
  "danger-dark",
  "danger-darker",
  "light",
  "dark",
  ...SERIES_TOKENS,
];

interface BorderVarSpec {
  variable: string;
  defaultValue: string;
  usage: string;
}

const BORDER_VARIABLES: BorderVarSpec[] = [
  { variable: "--dx-border-hairline", defaultValue: "#e5e7eb", usage: "Subtle structural dividers, cards, tables, and default .dx-border" },
  { variable: "--dx-border-strong", defaultValue: "#d1d5db", usage: "Emphasized borders, input outlines, and separators" },
  { variable: "--dx-card-border", defaultValue: "var(--dx-border-hairline)", usage: "Card container border color" },
  { variable: "--dx-input-border", defaultValue: "var(--dx-border-strong)", usage: "Form input border color (TextBox, DropDown, Numeric, etc.)" },
  { variable: "--dx-datagrid-border", defaultValue: "var(--dx-border-hairline)", usage: "DataGrid cell and frame border color" },
  { variable: "--dx-scheduler-border", defaultValue: "var(--dx-border-hairline)", usage: "Scheduler grid border color" },
  { variable: "--dx-alert-border", defaultValue: "var(--dx-border-hairline)", usage: "Alert container border color" },
  { variable: "--dx-toolbar-border", defaultValue: "var(--dx-border-hairline)", usage: "Toolbar frame border color" },
  { variable: "--dx-sidebar-footer-border", defaultValue: "1px solid var(--dx-border-hairline)", usage: "Full shorthand border above the sidebar footer" },
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function BordersPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Borders", icon: "border_style" },
              ]}
            />
            <Text as="h1" variant="h2">
              Borders
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Border-radius utilities, directional border toggles, color-only and shorthand border
              classes, and semantic border CSS variables. Click any class or variable to copy it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="border-radius"
              title="Border radius"
              description="Apply theme-aware corner rounding with .dx-rounded-* utility classes."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={12} wrap align="center">
                  {RADIUS_SPECS.map((spec) => {
                    const cls = spec.className.slice(1);
                    return (
                      <button
                        key={spec.className}
                        type="button"
                        className={`dx-bg-ink-primary dx-color-surface-page dx-border-0 dx-px-3 dx-py-2 dx-mono ${cls}`}
                        onClick={() => handleCopy(spec.className)}
                        title={`Copy ${spec.className}`}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                      >
                        {spec.className}
                      </button>
                    );
                  })}
                </Stack>

                <Table striped density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHeaderCell>Border-radius value</TableHeaderCell>
                      <TableHeaderCell>CSS class</TableHeaderCell>
                      <TableHeaderCell>CSS variable</TableHeaderCell>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {RADIUS_SPECS.map((spec) => (
                      <TableRow key={spec.className}>
                        <TableCell>{spec.value}</TableCell>
                        <TableCell>
                          <button
                            type="button"
                            className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                            onClick={() => handleCopy(spec.className)}
                            style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                          >
                            {spec.className}
                          </button>
                        </TableCell>
                        <TableCell>
                          {spec.variable === "—" ? (
                            <Text variant="caption" muted>
                              —
                            </Text>
                          ) : (
                            <button
                              type="button"
                              className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                              onClick={() => handleCopy(`var(${spec.variable})`)}
                              style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                            >
                              {spec.variable}
                            </button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Stack>
            </DemoSection>

            <DemoSection
              id="directional-borders"
              title="Add or remove borders arbitrarily"
              description="Use directional .dx-border-* classes to add a 1px hairline border on specific sides, or pair .dx-border with .dx-border-*-0 to remove individual sides. Logical start/end classes adapt automatically in RTL layouts."
            >
              <Stack gap={16}>
                <Stack gap={8}>
                  <Text variant="h6" as="h3">
                    Add borders
                  </Text>
                  <Row gap={12}>
                    {ADD_BORDER_CLASSES.map((cls) => (
                      <Column key={cls} span={6} spanSM={4} spanMD={3}>
                        <button
                          type="button"
                          className={`dx-w-100 dx-p-3 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-text-center ${cls}`}
                          onClick={() => handleCopy(`.${cls}`)}
                          title={`Copy .${cls}`}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          .{cls}
                        </button>
                      </Column>
                    ))}
                  </Row>
                </Stack>

                <Stack gap={8}>
                  <Text variant="h6" as="h3">
                    Remove borders
                  </Text>
                  <Row gap={12}>
                    {REMOVE_BORDER_CLASSES.map((cls) => (
                      <Column key={cls} span={6} spanSM={4} spanMD={4}>
                        <button
                          type="button"
                          className={`dx-w-100 dx-p-3 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-text-center dx-border ${cls}`}
                          onClick={() => handleCopy(`.${cls}`)}
                          title={`Copy .dx-border .${cls}`}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          .dx-border .{cls}
                        </button>
                      </Column>
                    ))}
                  </Row>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="border-color-utilities"
              title="Border color utility CSS classes"
              description="Pair .dx-border-color-* with .dx-border (or any directional border class) to color an existing border without overriding its width or style."
            >
              <Row gap={12}>
                {BORDER_COLOR_TOKENS.map((token) => (
                  <Column key={token} span={6} spanSM={4} spanMD={3}>
                    <button
                      type="button"
                      className={`dx-w-100 dx-px-2 dx-py-2 dx-bg-surface-card dx-color-ink-primary dx-mono dx-text-start dx-rounded-sm dx-border dx-border-color-${token}`}
                      onClick={() => handleCopy(`.dx-border-color-${token}`)}
                      title={`Copy .dx-border-color-${token}`}
                      style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                    >
                      .dx-border-color-{token}
                    </button>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="border-with-color"
              title="Border with color utility CSS classes"
              description="Shorthand .dx-border-<tone> classes set a 1px solid border colored with the corresponding theme token in a single class."
            >
              <Row gap={12}>
                {BORDER_TONE_CLASSES.map((tone) => (
                  <Column key={tone} span={6} spanSM={4} spanMD={4}>
                    <button
                      type="button"
                      className={`dx-w-100 dx-p-3 dx-bg-surface-card dx-color-ink-primary dx-mono dx-text-center dx-rounded-sm dx-border-${tone}`}
                      onClick={() => handleCopy(`.dx-border-${tone}`)}
                      title={`Copy .dx-border-${tone}`}
                      style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                    >
                      .dx-border-{tone}
                    </button>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="border-css-variables"
              title="Borders with CSS variables"
              description="Semantic CSS custom properties governing component and structural borders across all themes and color modes."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>CSS variable</TableHeaderCell>
                    <TableHeaderCell>Default value</TableHeaderCell>
                    <TableHeaderCell>Usage</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {BORDER_VARIABLES.map((item) => (
                    <TableRow key={item.variable}>
                      <TableCell>
                        <button
                          type="button"
                          className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                          onClick={() => handleCopy(`var(${item.variable})`)}
                          style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                        >
                          {item.variable}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                          {item.defaultValue}
                        </span>
                      </TableCell>
                      <TableCell>{item.usage}</TableCell>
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
            { id: "border-radius", label: "Border radius" },
            { id: "directional-borders", label: "Add or remove borders" },
            { id: "border-color-utilities", label: "Border color utilities" },
            { id: "border-with-color", label: "Border with color utilities" },
            { id: "border-css-variables", label: "Borders with CSS variables" },
          ]}
        />
      </aside>
    </div>
  );
}
