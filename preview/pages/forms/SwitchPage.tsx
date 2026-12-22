import { useState } from "react";
import {
  Breadcrumb,
  Card,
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

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to or from the Switch control." },
  { key: "Space / Enter", action: "Toggle the Switch between on and off." },
];

export function SwitchPage() {
  const [enabled, setEnabled] = useState(true);
  const [events, setEvents] = useState<string[]>([]);

  const handleToggle = (next: boolean) => {
    setEnabled(next);
    setEvents((prev) => [`Switch changed to: ${String(next)}`, ...prev].slice(0, 5));
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Switch", icon: "toggle_off" },
              ]}
            />
            <Text as="h1" variant="h2">
              Switch
            </Text>
            <Text variant="body2" muted>
              Binary toggle switch with ARIA switch semantics, controlled and uncontrolled modes, read-only lock, and disabled states.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Controlled & Uncontrolled"
              description="Bind checked and onChange for controlled state, or use defaultChecked for uncontrolled toggles."
            >
              <Stack gap={12}>
                <Switch
                  checked={enabled}
                  onChange={handleToggle}
                  label={enabled ? "Auto-deploy enabled" : "Auto-deploy paused"}
                />
                <Switch defaultChecked label="Uncontrolled (defaultChecked)" />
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
              id="disabled-and-readonly"
              title="Disabled & Read-Only"
              description="Prevent user interaction with disabled, or keep focusability while blocking changes with readOnly."
            >
              <Stack gap={10}>
                <Switch checked={false} onChange={() => {}} disabled label="Disabled (off)" />
                <Switch checked onChange={() => {}} disabled label="Disabled (on)" />
                <Switch checked onChange={() => {}} readOnly label="Read-only (locked on)" />
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Native button switch supports standard keyboard activation."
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

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "basic", label: "Controlled & Uncontrolled" },
            { id: "disabled-and-readonly", label: "Disabled & Read-Only" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
