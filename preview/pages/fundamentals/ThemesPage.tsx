import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  Column,
  Row,
  Stack,
  Switch,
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
import { PREVIEW_THEMES } from "../../themes";

interface ThemeMeta {
  id: string;
  description: string;
  stylesheet: string;
}

const THEME_META: Record<string, ThemeMeta> = {
  devstroop: {
    id: "devstroop",
    description: "Default crisp neutral theme tuned for developer tools and dashboards.",
    stylesheet: "@devstroop/dx-ui/dist/themes/devstroop.css",
  },
  material3: {
    id: "material3",
    description: "Material 3 inspired rounded surfaces, tonal elevation, and outline grammar.",
    stylesheet: "@devstroop/dx-ui/dist/themes/material3.css",
  },
  fluent: {
    id: "fluent",
    description: "Fluent 2 inspired subtle depth, cool neutrals, and crisp control geometry.",
    stylesheet: "@devstroop/dx-ui/dist/themes/fluent.css",
  },
  zen: {
    id: "zen",
    description: "Calm, minimal surface contrast with restrained borders and gentle spacing.",
    stylesheet: "@devstroop/dx-ui/dist/themes/zen.css",
  },
  github: {
    id: "github",
    description: "Compact documentation-friendly palette inspired by GitHub Primer.",
    stylesheet: "@devstroop/dx-ui/dist/themes/github.css",
  },
  "high-contrast": {
    id: "high-contrast",
    description: "Strong foreground/background separation and crisp borders for readability.",
    stylesheet: "@devstroop/dx-ui/dist/themes/high-contrast.css",
  },
  antd: {
    id: "antd",
    description: "Enterprise data-dense palette inspired by Ant Design v5 with crisp hairlines and blue focus halos.",
    stylesheet: "@devstroop/dx-ui/dist/themes/antd.css",
  },
  geist: {
    id: "geist",
    description: "Monochrome modern-web aesthetic inspired by Vercel Geist with razor-sharp hairlines.",
    stylesheet: "@devstroop/dx-ui/dist/themes/geist.css",
  },
};

function copyToken(value: string, onAction: (msg: string) => void) {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    void navigator.clipboard.writeText(value);
  }
  onAction(`Copied ${value}`);
}

export function ThemesPage({
  onAction,
  themeStyle,
  onChangeThemeStyle,
  dark,
  onToggleTheme,
}: {
  onAction: (msg: string) => void;
  themeStyle: string;
  onChangeThemeStyle: (styleId: string) => void;
  dark: boolean;
  onToggleTheme: () => void;
}) {
  const handleCopy = (value: string) => copyToken(value, onAction);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Themes", icon: "style" },
              ]}
            />
            <Text as="h1" variant="h2">
              Themes
            </Text>
            <Text variant="subtitle1" as="p" muted>
              Built-in theme stylesheets for <code>@devstroop/dx-ui</code>. Switch themes live below
              or toggle dark mode to inspect tokens and component styling across the preview.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="available-themes"
              title="Available themes"
              description="Click Apply to switch the entire preview immediately. All themes support both light and dark modes."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <Switch
                    checked={dark}
                    onChange={() => onToggleTheme()}
                    label="Dark mode (data-theme=&quot;dark&quot;)"
                  />
                  <Badge severity="info" shade="lighter">
                    Active: {themeStyle}
                  </Badge>
                </Stack>

                <Row gap={16}>
                  {PREVIEW_THEMES.map((theme) => {
                    const meta = THEME_META[theme.id];
                    const isActive = theme.id === themeStyle;
                    return (
                      <Column key={theme.id} span={12} spanSM={6} spanLG={4}>
                        <Card
                          className={`dx-h-100 ${isActive ? "dx-border-primary" : ""}`}
                        >
                          <Stack gap={12} className="dx-h-100 dx-justify-between">
                            <Stack gap={8}>
                              <Stack
                                orientation="horizontal"
                                gap={8}
                                align="center"
                                className="dx-justify-between"
                              >
                                <Text variant="h6" as="h3">
                                  {theme.label}
                                </Text>
                                {isActive && (
                                  <Badge severity="primary" shade="lighter" pill>
                                    Active
                                  </Badge>
                                )}
                              </Stack>
                              <Text variant="body2" muted as="p">
                                {meta?.description ?? `Built-in ${theme.label} theme stylesheet.`}
                              </Text>
                            </Stack>

                            <Stack orientation="horizontal" gap={8} wrap>
                              <Button
                                size="sm"
                                variant={isActive ? "filled" : "outlined"}
                                severity="primary"
                                onClick={() => {
                                  onChangeThemeStyle(theme.id);
                                  onAction(`Switched theme to ${theme.label}`);
                                }}
                              >
                                {isActive ? "Applied" : "Apply"}
                              </Button>
                              {meta && (
                                <Button
                                  size="sm"
                                  variant="text"
                                  severity="base"
                                  onClick={() => handleCopy(`import "${meta.stylesheet}";`)}
                                >
                                  Copy import
                                </Button>
                              )}
                            </Stack>
                          </Stack>
                        </Card>
                      </Column>
                    );
                  })}
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="theme-usage"
              title="Switching themes & color modes"
              description="Dx UI separates structural CSS from theme token stylesheets and uses HTML data attributes for live switching."
            >
              <Table striped density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Layer / Attribute</TableHeaderCell>
                    <TableHeaderCell>Value</TableHeaderCell>
                    <TableHeaderCell>Purpose</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <button
                        type="button"
                        className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                        onClick={() => handleCopy('import "@devstroop/dx-ui/dist/structure.css";')}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                      >
                        structure.css
                      </button>
                    </TableCell>
                    <TableCell>Always required</TableCell>
                    <TableCell>Component layout and structural rules without theme colors.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <button
                        type="button"
                        className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                        onClick={() => handleCopy('import "@devstroop/dx-ui/dist/utilities.css";')}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                      >
                        utilities.css
                      </button>
                    </TableCell>
                    <TableCell>Optional</TableCell>
                    <TableCell>Spacing, display, sizing, border, color, and shadow helper classes.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <button
                        type="button"
                        className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                        onClick={() => handleCopy('document.documentElement.dataset.theme = "dark";')}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                      >
                        data-theme
                      </button>
                    </TableCell>
                    <TableCell>
                      <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                        &quot;light&quot; | &quot;dark&quot;
                      </span>
                    </TableCell>
                    <TableCell>Switches the active theme between light and dark color modes.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <button
                        type="button"
                        className="dx-border-0 dx-bg-surface-subtle dx-color-ink-primary dx-mono dx-px-2 dx-py-1 dx-rounded-sm"
                        onClick={() => handleCopy('import "@devstroop/dx-ui/dist/themes/wcag.css";')}
                        style={{ cursor: "pointer", fontSize: "var(--dx-text-xs)" }}
                      >
                        wcag.css
                      </button>
                    </TableCell>
                    <TableCell>Optional overlay</TableCell>
                    <TableCell>Additional WCAG contrast stylesheet shipped in dist/themes/.</TableCell>
                  </TableRow>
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
            { id: "available-themes", label: "Available themes" },
            { id: "theme-usage", label: "Switching themes & modes" },
          ]}
        />
      </aside>
    </div>
  );
}
