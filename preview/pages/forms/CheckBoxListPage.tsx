import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  CheckBoxList,
  SelectBar,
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

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus into or out of the CheckBoxList." },
  { key: "ArrowDown / ArrowRight", action: "Move focus to the next enabled checkbox." },
  { key: "ArrowUp / ArrowLeft", action: "Move focus to the previous enabled checkbox." },
  { key: "Home / End", action: "Move focus to the first or last enabled checkbox." },
  { key: "Space", action: "Toggle the focused checkbox (or Select All master checkbox)." },
];

export function CheckBoxListPage() {
  const [channels, setChannels] = useState<string[]>(["email", "push"]);
  const [permissions, setPermissions] = useState<string[]>(["read", "write"]);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [regions, setRegions] = useState<string[]>(["us", "eu"]);
  const [lockedList, setLockedList] = useState<string[]>(["core", "analytics"]);
  const [templateSel, setTemplateSel] = useState<string[]>(["sso"]);
  const [events, setEvents] = useState<string[]>([]);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "CheckBoxList", icon: "checklist_rtl" },
              ]}
            />
            <Text as="h1" variant="h2">
              CheckBoxList
            </Text>
            <Text variant="body2" muted>
              Multi-selection checkbox group with tri-state Select All, flexible layout props, per-item disabled/read-only controls, custom templates, and arrow-key navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Basic CheckBoxList"
              description="Vertical multi-select list with live change log."
            >
              <Stack gap={10}>
                <CheckBoxList
                  value={channels}
                  onChange={(next) => {
                    setChannels(next);
                    setEvents((prev) => [`Selected: [${next.join(", ")}]`, ...prev].slice(0, 5));
                  }}
                  options={[
                    { value: "email", label: "Email notifications" },
                    { value: "push", label: "Push notifications" },
                    { value: "sms", label: "SMS alerts" },
                    { value: "webhook", label: "Webhook events" },
                  ]}
                />
                <Text variant="caption" muted>
                  Selected: <code>{channels.join(", ") || "none"}</code>
                </Text>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Recent changes
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="select-all"
              title="Allow Select All"
              description="Enable allowSelectAll to prepend a tri-state master checkbox with customizable selectAllText."
            >
              <Stack gap={10}>
                <CheckBoxList
                  allowSelectAll
                  selectAllText="Select all permissions"
                  value={permissions}
                  onChange={setPermissions}
                  options={[
                    { value: "read", label: "Read resources" },
                    { value: "write", label: "Write resources" },
                    { value: "deploy", label: "Deploy releases" },
                    { value: "billing", label: "Manage billing" },
                  ]}
                />
                <Text variant="caption" muted>
                  Active permissions: <code>{permissions.join(", ") || "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="orientation-and-layout"
              title="Orientation & Layout"
              description="Switch between horizontal and vertical layouts and customize gap, wrap, align, and justify."
            >
              <Stack gap={12}>
                <SelectBar
                  size="sm"
                  value={orientation}
                  onChange={(v) => setOrientation(v as "horizontal" | "vertical")}
                  options={[
                    { value: "horizontal", label: "Horizontal" },
                    { value: "vertical", label: "Vertical" },
                  ]}
                />
                <CheckBoxList
                  orientation={orientation}
                  gap={20}
                  wrap
                  value={regions}
                  onChange={setRegions}
                  options={[
                    { value: "us", label: "North America" },
                    { value: "eu", label: "Europe" },
                    { value: "apac", label: "Asia Pacific" },
                    { value: "latam", label: "Latin America" },
                  ]}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="disabled-and-readonly"
              title="Per-Item Disabled, Read-Only & Hidden"
              description="Select All preserves already-selected disabled or read-only items while toggling selectable items."
            >
              <Stack gap={10}>
                <CheckBoxList
                  allowSelectAll
                  value={lockedList}
                  onChange={setLockedList}
                  options={[
                    { value: "core", label: "Core runtime (disabled, always on)", disabled: true },
                    { value: "analytics", label: "Analytics (read-only)", readOnly: true },
                    { value: "hidden", label: "Hidden option", visible: false },
                    { value: "exports", label: "CSV Exports" },
                    { value: "audit", label: "Audit Logs" },
                  ]}
                />
                <Text variant="caption" muted>
                  Selected: <code>{lockedList.join(", ")}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-template"
              title="Custom Option Template"
              description="Use renderOption to enrich labels with status badges."
            >
              <CheckBoxList
                value={templateSel}
                onChange={setTemplateSel}
                options={[
                  { value: "sso", label: "SAML Single Sign-On" },
                  { value: "scim", label: "SCIM Directory Sync" },
                  { value: "byok", label: "Customer-Managed Keys" },
                ]}
                renderOption={(opt, checked) => (
                  <Stack orientation="horizontal" gap={8} align="center">
                    <span>{opt.label}</span>
                    {opt.value === "byok" ? (
                      <Badge severity={checked ? "primary" : "warning"} size="xs">
                        Beta
                      </Badge>
                    ) : null}
                  </Stack>
                )}
              />
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Arrow keys, Home, and End move focus cleanly across enabled checkboxes."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key</TableHeaderCell>
                    <TableHeaderCell>Action</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEYBOARD_SHORTCUTS.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell>
                        <code>{row.key}</code>
                      </TableCell>
                      <TableCell>{row.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
            { id: "basic", label: "Basic" },
            { id: "select-all", label: "Allow Select All" },
            { id: "orientation-and-layout", label: "Orientation & Layout" },
            { id: "disabled-and-readonly", label: "Disabled & Read-Only" },
            { id: "custom-template", label: "Custom Template" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
