import { useEffect, useRef, useState } from "react";
import {
  Breadcrumb,
  DataGrid,
  Icon,
  SplitButton,
  Stack,
  Text,
  Toc,
  type SplitButtonItem,
  type UiSeverity,
  type UiSize,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SHADED_SEVERITIES: Array<{ id: UiSeverity; label: string }> = [
  { id: "primary", label: "Primary" },
  { id: "secondary", label: "Secondary" },
  { id: "base", label: "Base" },
  { id: "info", label: "Info" },
  { id: "success", label: "Success" },
  { id: "warning", label: "Warning" },
  { id: "danger", label: "Danger" },
];

const VARIANT_SECTIONS: Array<{
  id: string;
  variant: UiVariant;
  title: string;
  description: string;
}> = [
  {
    id: "filled",
    variant: "filled",
    title: "Filled SplitButton",
    description: "Default solid split buttons with theme-controlled elevation.",
  },
  {
    id: "flat",
    variant: "flat",
    title: "Flat SplitButton",
    description: 'Use variant="flat" for solid split buttons without elevation shadow.',
  },
  {
    id: "outlined",
    variant: "outlined",
    title: "Outlined SplitButton",
    description: 'Use variant="outlined" for bordered split buttons.',
  },
  {
    id: "text",
    variant: "text",
    title: "Text SplitButton",
    description: 'Use variant="text" for low-emphasis inline split buttons.',
  },
];

const SIZES: Array<{ id: UiSize; label: string }> = [
  { id: "xs", label: "XS" },
  { id: "sm", label: "SM" },
  { id: "md", label: "MD" },
  { id: "lg", label: "LG" },
  { id: "xl", label: "XL" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the main action button or the menu toggle button." },
  { key: "Space / Enter (action)", action: "Trigger the primary action (or open the popup when alwaysOpenPopup is true)." },
  { key: "Space / Enter (toggle)", action: "Open the menu popup and focus the first enabled item." },
  { key: "ArrowDown (toggle)", action: "Open the menu popup and focus the first enabled item." },
  { key: "ArrowUp (toggle)", action: "Open the menu popup and focus the last enabled item." },
  { key: "ArrowDown / ArrowUp (menu)", action: "Focus the next or previous enabled menu item." },
  { key: "Home / End (menu)", action: "Focus the first or last enabled menu item." },
  { key: "Space / Enter (menu)", action: "Activate the focused menu item and close the popup." },
  { key: "Escape", action: "Close the popup and return focus to the menu toggle button." },
  { key: "Alphanumeric (menu)", action: "Jump focus to the next enabled menu item starting with the typed key." },
];

export function SplitButtonPage({ onAction }: { onAction: (msg: string) => void }) {
  const [busy, setBusy] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerBusy = () => {
    setBusy(true);
    onAction("Deploying… (2s)");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBusy(false);
      timerRef.current = null;
    }, 2000);
  };

  const makeItems = (prefix: string): SplitButtonItem[] => [
    { key: "item-1", label: "Item 1", icon: "account_box", onClick: () => onAction(`${prefix} → Item 1`) },
    { key: "item-2", label: "Item 2", icon: "account_balance_wallet", onClick: () => onAction(`${prefix} → Item 2`) },
    { key: "delete", label: "Delete", icon: "delete", severity: "danger", onClick: () => onAction(`${prefix} → Delete`) },
  ];

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "SplitButton", icon: "arrow_drop_down_circle" },
              ]}
            />
            <Text as="h1" variant="h2">
              SplitButton
            </Text>
            <Text variant="body1" muted>
              Pairs a primary action button with a dropdown menu of related actions, supporting
              orthogonal variants, severities, shades, sizes, icons, busy state, and keyboard
              type-ahead.
            </Text>
          </Stack>

          <Stack gap={24}>
            {VARIANT_SECTIONS.map(({ id, variant, title, description }) => (
              <DemoSection key={id} id={id} title={title}>
                <Stack gap={10}>
                  <Text variant="caption" muted>
                    {description}
                  </Text>
                  <Stack orientation="horizontal" gap={10} wrap align="center">
                    {SHADED_SEVERITIES.map((s) => (
                      <SplitButton
                        key={`${variant}-${s.id}`}
                        label={s.label}
                        variant={variant}
                        severity={s.id}
                        onClick={() => onAction(`${title}: ${s.label}`)}
                        items={makeItems(`${variant}/${s.label}`)}
                      />
                    ))}
                  </Stack>
                </Stack>
              </DemoSection>
            ))}

            <DemoSection id="content" title="Content & Icons">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <SplitButton
                  label="Save"
                  icon="save"
                  variant="filled"
                  severity="primary"
                  onClick={() => onAction("Save")}
                  items={[
                    { key: "save-as", label: "Save As…", icon: "save_as", onClick: () => onAction("Save As") },
                    { key: "save-close", label: "Save & Close", icon: "check_circle", severity: "success", onClick: () => onAction("Save & Close") },
                    { key: "discard", label: "Discard Draft", icon: "delete", severity: "danger", onClick: () => onAction("Discard") },
                  ]}
                />
                <SplitButton
                  icon="add_circle"
                  buttonAriaLabel="Create item"
                  variant="filled"
                  severity="secondary"
                  onClick={() => onAction("Create")}
                  items={makeItems("Icon-only")}
                />
                <SplitButton
                  variant="outlined"
                  severity="info"
                  onClick={() => onAction("Custom content")}
                  items={makeItems("Custom")}
                >
                  <Icon name="rocket_launch" size={16} />
                  <span>Release</span>
                </SplitButton>
              </Stack>
            </DemoSection>

            <DemoSection id="sizes" title="SplitButton Sizes">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                {SIZES.map((sz) => (
                  <SplitButton
                    key={sz.id}
                    label={`Size ${sz.label}`}
                    size={sz.id}
                    variant="filled"
                    severity="primary"
                    onClick={() => onAction(`Size ${sz.label}`)}
                    items={makeItems(sz.label)}
                  />
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="states" title="Disabled & Busy">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <SplitButton
                  label="Disabled"
                  variant="filled"
                  severity="primary"
                  disabled
                  onClick={() => onAction("Disabled")}
                  items={makeItems("Disabled")}
                />
                <SplitButton
                  label="Deploy"
                  icon="cloud_upload"
                  variant="filled"
                  severity="success"
                  isBusy={busy}
                  busyText="Deploying…"
                  onClick={triggerBusy}
                  items={[
                    { key: "canary", label: "Canary Deploy", icon: "science", onClick: () => onAction("Canary") },
                    { key: "rollback", label: "Rollback", icon: "history", severity: "danger", onClick: () => onAction("Rollback") },
                  ]}
                />
              </Stack>
            </DemoSection>

            <DemoSection id="popup-behavior" title="AlwaysOpenPopup & DropDownIcon">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <SplitButton
                  label="Always Open Menu"
                  icon="menu"
                  variant="outlined"
                  severity="primary"
                  alwaysOpenPopup
                  items={makeItems("AlwaysOpenPopup")}
                />
                <SplitButton
                  label="Custom Icon"
                  variant="filled"
                  severity="dark"
                  dropDownIcon="more_vert"
                  onClick={() => onAction("Custom DropDownIcon")}
                  items={makeItems("CustomIcon")}
                />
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
            { id: "filled", label: "Filled" },
            { id: "flat", label: "Flat" },
            { id: "outlined", label: "Outlined" },
            { id: "text", label: "Text" },
            { id: "content", label: "Content & Icons" },
            { id: "sizes", label: "Sizes" },
            { id: "states", label: "Disabled & Busy" },
            { id: "popup-behavior", label: "Popup & Icon" },
            { id: "keyboard", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
