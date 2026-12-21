import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  DataGrid,
  Stack,
  Text,
  Toc,
  ToggleButton,
  type UiSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: Array<{ id: UiSize; label: string }> = [
  { id: "xs", label: "XS" },
  { id: "sm", label: "SM" },
  { id: "md", label: "MD" },
  { id: "lg", label: "LG" },
  { id: "xl", label: "XL" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to a ToggleButton." },
  { key: "Enter", action: "Click and toggle the focused ToggleButton." },
  { key: "Space", action: "Click and toggle the focused ToggleButton." },
];

export function ToggleButtonPage() {
  const [bound, setBound] = useState(true);
  const [shaded, setShaded] = useState(true);
  const [styled, setStyled] = useState(true);
  const [visible, setVisible] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "ToggleButton", icon: "toggle_on" },
              ]}
            />
            <Text as="h1" variant="h2">
              ToggleButton
            </Text>
            <Text variant="body1" muted>
              Switches between pressed and unpressed states with configurable toggled variant,
              severity, shade, and automatic icon swapping.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="bound" title="Bound & Uncontrolled ToggleButton">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <ToggleButton
                  pressed={bound}
                  onPressedChange={setBound}
                  variant="filled"
                  severity="primary"
                  text={bound ? "Auto-refresh: On" : "Auto-refresh: Off"}
                />
                <Badge severity={bound ? "success" : "base"} shade="lighter" pill text={bound ? "Pressed" : "Unpressed"} />
                <ToggleButton
                  defaultPressed
                  variant="outlined"
                  severity="base"
                  text="Uncontrolled Toggle"
                />
              </Stack>
            </DemoSection>

            <DemoSection id="shade" title="ToggleButton Shade">
              <Stack gap={8}>
                <Text variant="caption" muted>
                  Use <code>toggleShade</code> to control the active shade when pressed (defaults to{" "}
                  <code>darker</code> on colored severities).
                </Text>
                <Stack orientation="horizontal" gap={10} wrap align="center">
                  <ToggleButton
                    pressed={shaded}
                    onPressedChange={setShaded}
                    variant="filled"
                    severity="primary"
                    shade="light"
                    toggleShade="darker"
                    text="Light → Darker"
                  />
                  <ToggleButton
                    defaultPressed
                    variant="filled"
                    severity="secondary"
                    shade="lighter"
                    toggleShade="dark"
                    text="Lighter → Dark"
                  />
                  <ToggleButton
                    defaultPressed
                    variant="filled"
                    severity="info"
                    toggleShade="lighter"
                    text="Default → Lighter"
                  />
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="style" title="ToggleButton Style (Severity)">
              <Stack gap={8}>
                <Text variant="caption" muted>
                  Use <code>toggleSeverity</code> to transition semantic colors when pressed.
                </Text>
                <Stack orientation="horizontal" gap={10} wrap align="center">
                  <ToggleButton
                    pressed={styled}
                    onPressedChange={setStyled}
                    variant="filled"
                    severity="base"
                    toggleSeverity="primary"
                    text="Base → Primary"
                  />
                  <ToggleButton
                    defaultPressed
                    variant="filled"
                    severity="secondary"
                    toggleSeverity="success"
                    text="Secondary → Success"
                  />
                  <ToggleButton
                    defaultPressed={false}
                    variant="filled"
                    severity="info"
                    toggleSeverity="danger"
                    text="Info → Danger"
                  />
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="variants" title="ToggleButton Variants">
              <Stack orientation="horizontal" gap={10} wrap align="center">
                <ToggleButton defaultPressed variant="filled" severity="primary" text="Filled" />
                <ToggleButton defaultPressed variant="flat" severity="secondary" text="Flat" />
                <ToggleButton defaultPressed variant="outlined" severity="info" text="Outlined" />
                <ToggleButton defaultPressed variant="text" severity="success" text="Text" />
                <ToggleButton
                  defaultPressed
                  variant="outlined"
                  severity="primary"
                  toggleVariant="filled"
                  toggleSeverity="primary"
                  text="Outlined → Filled"
                />
              </Stack>
            </DemoSection>

            <DemoSection id="content" title="Content & ToggleIcon">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <ToggleButton
                  pressed={visible}
                  onPressedChange={setVisible}
                  variant="outlined"
                  severity="base"
                  icon="visibility_off"
                  toggleIcon="visibility"
                  text={visible ? "Visible" : "Hidden"}
                />
                <ToggleButton
                  pressed={bookmarked}
                  onPressedChange={setBookmarked}
                  variant="outlined"
                  severity="warning"
                  toggleVariant="filled"
                  toggleSeverity="warning"
                  icon="bookmark_border"
                  toggleIcon="bookmark"
                  text={bookmarked ? "Saved" : "Bookmark"}
                />
                <ToggleButton
                  defaultPressed
                  variant="filled"
                  severity="primary"
                  icon="notifications_off"
                  toggleIcon="notifications_active"
                  aria-label="Toggle notifications"
                />
              </Stack>
            </DemoSection>

            <DemoSection id="sizes" title="ToggleButton Sizes">
              <Stack orientation="horizontal" gap={10} wrap align="center">
                {SIZES.map((sz) => (
                  <ToggleButton
                    key={sz.id}
                    defaultPressed
                    size={sz.id}
                    variant="filled"
                    severity="primary"
                    icon="check"
                    text={`Size ${sz.label}`}
                  />
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="disabled" title="Disabled ToggleButton">
              <Stack orientation="horizontal" gap={10} wrap align="center">
                <ToggleButton pressed={false} disabled variant="filled" severity="primary" text="Disabled Off" />
                <ToggleButton pressed disabled variant="filled" severity="primary" text="Disabled On" />
                <ToggleButton pressed disabled variant="outlined" severity="base" text="Outlined Disabled" />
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
                    render: (r) => <kbd className="ui-kbd">{r.key}</kbd>,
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
        </Stack>
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "bound", label: "Bound & Uncontrolled" },
            { id: "shade", label: "Shade" },
            { id: "style", label: "Style (Severity)" },
            { id: "variants", label: "Variants" },
            { id: "content", label: "Content & ToggleIcon" },
            { id: "sizes", label: "Sizes" },
            { id: "disabled", label: "Disabled" },
            { id: "keyboard", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
