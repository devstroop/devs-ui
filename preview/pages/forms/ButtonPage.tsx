import { useEffect, useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  DataGrid,
  Icon,
  Stack,
  Text,
  Toc,
  type UiSeverity,
  type UiShade,
  type UiSize,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SHADED_SEVERITIES: Array<{ id: UiSeverity; label: string; icon: string }> = [
  { id: "primary", label: "Primary", icon: "add_circle" },
  { id: "secondary", label: "Secondary", icon: "add_circle" },
  { id: "base", label: "Base", icon: "refresh" },
  { id: "info", label: "Info", icon: "privacy_tip" },
  { id: "success", label: "Success", icon: "check_circle" },
  { id: "warning", label: "Warning", icon: "warning_amber" },
  { id: "danger", label: "Danger", icon: "report" },
];

const SHADES: Array<{ id: UiShade; label: string }> = [
  { id: "lighter", label: "Lighter" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "darker", label: "Darker" },
];

const VARIANT_SECTIONS: Array<{
  variant: UiVariant;
  title: string;
  description: string;
}> = [
  {
    variant: "filled",
    title: "Filled Buttons",
    description:
      "Default solid buttons. Elevation shadow is controlled by the active theme (e.g. Material 3, Devstroop, Fluent, GitHub vs flat in Zen / High Contrast).",
  },
  {
    variant: "flat",
    title: "Flat Buttons",
    description: 'Use variant="flat" for solid buttons with elevation shadow explicitly removed across all themes.',
  },
  {
    variant: "outlined",
    title: "Outlined Buttons",
    description: 'Use variant="outlined" for bordered buttons with subtle hover fill.',
  },
  {
    variant: "text",
    title: "Text Buttons",
    description: 'Use variant="text" for low-emphasis inline actions.',
  },
];

const SIZES: Array<{ id: UiSize; label: string }> = [
  { id: "xs", label: "Extra Small" },
  { id: "sm", label: "Small" },
  { id: "md", label: "Medium" },
  { id: "lg", label: "Large" },
  { id: "xl", label: "Extra Large" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the next focusable button." },
  { key: "Shift + Tab", action: "Move focus to the previous focusable button." },
  { key: "Enter", action: "Activate the focused button or link CTA." },
  { key: "Space", action: "Activate the focused button." },
];

export function ButtonPage({ onAction }: { onAction: (msg: string) => void }) {
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerBusy = () => {
    setBusy(true);
    onAction("Busy cycle started (2s)");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBusy(false);
      timerRef.current = null;
    }, 2000);
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Button", icon: "smart_button" },
              ]}
            />
            <Text as="h1" variant="h2">
              Button
            </Text>
            <Text variant="body1" muted>
              Filled, flat, outlined, and text variants composed orthogonally with 9 severities, 5
              shades, 5 sizes, icons, busy/disabled states, and anchor links.
            </Text>
          </Stack>

          {VARIANT_SECTIONS.map(({ variant, title, description }) => (
            <DemoSection key={variant} id={variant} title={title}>
              <Stack gap={12}>
                <Text variant="caption" muted>
                  {description}
                </Text>
                <Stack orientation="horizontal" gap={8} wrap>
                  {SHADED_SEVERITIES.map((s) => (
                    <Button
                      key={s.id}
                      variant={variant}
                      severity={s.id}
                      onClick={() => onAction(`${title}: ${s.label}`)}
                    >
                      {s.label}
                    </Button>
                  ))}
                </Stack>

                <Text variant="overline" muted>
                  {title.replace(" Buttons", "")} Shades
                </Text>
                <Stack gap={8}>
                  {SHADES.map((shade) => (
                    <Stack key={shade.id} orientation="horizontal" gap={8} wrap align="center">
                      <Text variant="caption" muted style={{ minWidth: 52 }}>
                        {shade.label}
                      </Text>
                      {SHADED_SEVERITIES.map((s) => (
                        <Button
                          key={`${shade.id}-${s.id}`}
                          variant={variant}
                          severity={s.id}
                          shade={shade.id}
                          size="sm"
                          onClick={() => onAction(`${variant} / ${s.id} / ${shade.id}`)}
                        >
                          {s.label}
                        </Button>
                      ))}
                    </Stack>
                  ))}
                </Stack>

                <Stack gap={4}>
                  <Text variant="overline" muted>
                    Light &amp; Dark (unshaded)
                  </Text>
                  <Stack orientation="horizontal" gap={8} wrap align="center">
                    <span
                      style={
                        variant === "outlined" || variant === "text"
                          ? {
                              display: "inline-flex",
                              padding: 8,
                              borderRadius: "var(--dx-radius-sm)",
                              background: "#18181b",
                            }
                          : undefined
                      }
                    >
                      <Button
                        variant={variant}
                        severity="light"
                        onClick={() => onAction(`${variant}: Light`)}
                      >
                        Light
                      </Button>
                    </span>
                    <span
                      style={
                        variant === "outlined" || variant === "text"
                          ? {
                              display: "inline-flex",
                              padding: 8,
                              borderRadius: "var(--dx-radius-sm)",
                              background: "#ffffff",
                            }
                          : undefined
                      }
                    >
                      <Button
                        variant={variant}
                        severity="dark"
                        onClick={() => onAction(`${variant}: Dark`)}
                      >
                        Dark
                      </Button>
                    </span>
                  </Stack>
                </Stack>
              </Stack>
            </DemoSection>
          ))}

          <DemoSection id="content" title="Content in Buttons">
            <Stack gap={12}>
              <Text variant="overline" muted>
                Icon-Only Buttons
              </Text>
              <Stack orientation="horizontal" gap={8} wrap>
                {SHADED_SEVERITIES.map((s) => (
                  <Button
                    key={`icon-${s.id}`}
                    variant="filled"
                    severity={s.id}
                    icon={s.icon}
                    aria-label={`${s.label} action`}
                    onClick={() => onAction(`${s.label} icon button`)}
                  />
                ))}
              </Stack>

              <Text variant="overline" muted>
                Icon &amp; Text Buttons
              </Text>
              <Stack orientation="horizontal" gap={8} wrap>
                {SHADED_SEVERITIES.map((s) => (
                  <Button
                    key={`icon-text-${s.id}`}
                    variant="filled"
                    severity={s.id}
                    icon={s.icon}
                    onClick={() => onAction(`${s.label} icon + text`)}
                  >
                    {s.label}
                  </Button>
                ))}
              </Stack>

              <Text variant="overline" muted>
                Trailing Icon, Link CTA &amp; Custom Content
              </Text>
              <Stack orientation="horizontal" gap={8} wrap align="center">
                <Button
                  variant="filled"
                  severity="primary"
                  endIcon="arrow_forward"
                  onClick={() => onAction("Continue")}
                >
                  Continue
                </Button>
                <Button variant="outlined" severity="primary" href="#button-cta" endIcon="open_in_new">
                  Link CTA
                </Button>
                <Button
                  variant="outlined"
                  severity="base"
                  onClick={() => onAction("Custom content button")}
                >
                  <Icon name="rocket_launch" size={16} />
                  <span>Deploy</span>
                  <Text as="span" variant="caption" muted>
                    v0.1
                  </Text>
                </Button>
              </Stack>
            </Stack>
          </DemoSection>

          <DemoSection id="sizes" title="Button Sizes">
            <Stack gap={12}>
              <Stack orientation="horizontal" gap={8} wrap align="center">
                {SIZES.map((sz) => (
                  <Button
                    key={`sz-${sz.id}`}
                    variant="filled"
                    severity="primary"
                    size={sz.id}
                    icon="add"
                    onClick={() => onAction(`Size: ${sz.label}`)}
                  >
                    {sz.label}
                  </Button>
                ))}
              </Stack>
              <Stack orientation="horizontal" gap={8} wrap align="center">
                {SIZES.map((sz) => (
                  <Button
                    key={`sz-icon-${sz.id}`}
                    variant="outlined"
                    severity="primary"
                    size={sz.id}
                    icon="edit"
                    aria-label={`Edit (${sz.label})`}
                    onClick={() => onAction(`Icon size: ${sz.label}`)}
                  />
                ))}
              </Stack>
            </Stack>
          </DemoSection>

          <DemoSection id="busy" title="Busy Button (Interactive)">
            <Stack gap={8}>
              <Text variant="caption" muted>
                Click either button to simulate a 2-second async action with spinner-only vs{" "}
                <code>busyText</code>.
              </Text>
              <Stack orientation="horizontal" gap={12} wrap>
                <Button
                  variant="filled"
                  severity="primary"
                  isBusy={busy}
                  onClick={triggerBusy}
                  style={{ minWidth: 140 }}
                >
                  Save
                </Button>
                <Button
                  variant="filled"
                  severity="primary"
                  icon="save"
                  isBusy={busy}
                  busyText="Saving…"
                  onClick={triggerBusy}
                  style={{ minWidth: 140 }}
                >
                  Save
                </Button>
              </Stack>
            </Stack>
          </DemoSection>

          <DemoSection id="disabled" title="Disabled Buttons">
            <Stack orientation="horizontal" gap={8} wrap>
              <Button variant="filled" severity="primary" disabled>
                Filled Disabled
              </Button>
              <Button variant="flat" severity="success" disabled>
                Flat Disabled
              </Button>
              <Button variant="outlined" severity="danger" disabled>
                Outlined Disabled
              </Button>
              <Button variant="text" severity="secondary" disabled>
                Text Disabled
              </Button>
              <Button variant="outlined" severity="primary" href="#disabled-link" disabled>
                Link Disabled
              </Button>
            </Stack>
          </DemoSection>

          <DemoSection id="keyboard" title="Keyboard Navigation">
            <DataGrid
              rows={KEYBOARD_SHORTCUTS}
              getRowKey={(r) => r.key}
              paginated={false}
              columns={[
                {
                  key: "key",
                  header: "Key",
                  render: (r) => <kbd className="dx-kbd">{r.key}</kbd>,
                },
                {
                  key: "action",
                  header: "Action",
                  render: (r) => r.action,
                },
              ]}
            />
          </DemoSection>
        </Stack>
      </div>
      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "filled", label: "Filled Buttons" },
            { id: "flat", label: "Flat Buttons" },
            { id: "outlined", label: "Outlined Buttons" },
            { id: "text", label: "Text Buttons" },
            { id: "content", label: "Content in Buttons" },
            { id: "sizes", label: "Button Sizes" },
            { id: "busy", label: "Busy Button" },
            { id: "disabled", label: "Disabled Buttons" },
            { id: "keyboard", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
