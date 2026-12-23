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

interface ShadowSpec {
  cls: string;
  variable: string;
  defaultValue: string;
  usage: string;
}

const SHADOW_SPECS: ShadowSpec[] = [
  {
    cls: ".dx-shadow-none",
    variable: "—",
    defaultValue: "none",
    usage: "Explicitly remove box-shadow from an element.",
  },
  {
    cls: ".dx-shadow-sm",
    variable: "--dx-shadow-sm",
    defaultValue: "0 1px 2px rgba(16, 24, 40, 0.05)",
    usage: "Subtle elevation for chips, badges, and small floating controls.",
  },
  {
    cls: ".dx-shadow-card",
    variable: "--dx-shadow-card",
    defaultValue: "0 1px 2px rgba(16, 24, 40, 0.04)",
    usage: "Resting elevation for cards and segmented containers.",
  },
  {
    cls: ".dx-shadow-elevated",
    variable: "--dx-shadow-elevated",
    defaultValue: "0 8px 24px rgba(15, 23, 42, 0.12)",
    usage: "Popups, menus, tooltips, dropdowns, and floating action buttons.",
  },
  {
    cls: ".dx-shadow-lg",
    variable: "--dx-shadow-lg",
    defaultValue: "0 16px 36px rgba(15, 23, 42, 0.18)",
    usage: "High elevation for dialogs, drawers, and active drag surfaces.",
  },
];

const COMPONENT_SHADOW_VARS = [
  { variable: "--dx-card-shadow", defaultValue: "var(--dx-shadow-card)", usage: "Card surface shadow" },
  { variable: "--dx-tooltip-shadow", defaultValue: "var(--dx-shadow-elevated)", usage: "Tooltip overlay shadow" },
  { variable: "--dx-toolbar-popup-shadow", defaultValue: "var(--dx-shadow-elevated)", usage: "Toolbar overflow popup shadow" },
  { variable: "--dx-fab-shadow", defaultValue: "var(--dx-shadow-elevated)", usage: "FloatingActionButton resting shadow" },
  { variable: "--dx-fab-hover-shadow", defaultValue: "var(--dx-shadow-lg)", usage: "FloatingActionButton hover shadow" },
  { variable: "--dx-dialog-shadow", defaultValue: "0 20px 48px rgba(0, 0, 0, 0.24)", usage: "Dialog modal shadow" },
];

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function ShadowsPage({ onAction }: { onAction: (msg: string) => void }) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Shadows", icon: "layers" },
              ]}
            />
            <Text as="h1" variant="h2">
              Shadows
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Elevation utility classes and semantic box-shadow tokens. Switch the active theme or
              color mode to see how each theme adjusts elevation. Click any class or variable to copy
              it.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="shadow-utilities"
              title="Elevation utilities"
              description="Apply theme-aware box-shadow elevation using .dx-shadow-* classes from utilities.scss."
            >
              <Row gap={16}>
                {SHADOW_SPECS.map((item) => {
                  const className = item.cls.slice(1);
                  return (
                    <Column key={item.cls} span={12} spanSM={6} spanMD={4}>
                      <button
                        type="button"
                        className={`dx-w-100 dx-p-4 dx-bg-surface-card dx-border dx-rounded-md dx-text-start ${className}`}
                        onClick={() => handleCopy(item.cls)}
                        title={`Copy ${item.cls}`}
                        style={{ cursor: "pointer", minHeight: 96 }}
                      >
                        <Stack gap={4}>
                          <Text variant="body2" as="span" mono>
                            {item.cls}
                          </Text>
                          <Text variant="caption" muted as="span">
                            {item.variable === "—" ? "none" : item.variable}
                          </Text>
                        </Stack>
                      </button>
                    </Column>
                  );
                })}
              </Row>
            </DemoSection>

            <DemoSection
              id="shadow-reference"
              title="Shadow utility reference"
              description="Default light-mode values from _tokens-default.scss. Individual themes override these tokens to match their elevation style."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>CSS class</TableHeaderCell>
                    <TableHeaderCell>CSS variable</TableHeaderCell>
                    <TableHeaderCell>Default value</TableHeaderCell>
                    <TableHeaderCell>Usage</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SHADOW_SPECS.map((item) => (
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

            <DemoSection
              id="component-shadow-vars"
              title="Component shadow tokens"
              description="Component-scoped aliases referencing the core elevation scale."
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
                  {COMPONENT_SHADOW_VARS.map((item) => (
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
            { id: "shadow-utilities", label: "Elevation utilities" },
            { id: "shadow-reference", label: "Shadow reference" },
            { id: "component-shadow-vars", label: "Component shadow tokens" },
          ]}
        />
      </aside>
    </div>
  );
}
