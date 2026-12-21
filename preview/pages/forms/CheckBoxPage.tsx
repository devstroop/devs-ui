import { useState } from "react";
import {
  Breadcrumb,
  Card,
  CheckBox,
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
  { key: "Tab", action: "Move focus to or from the CheckBox." },
  { key: "Space", action: "Toggle the CheckBox (or cycle false → null → true when triState is enabled)." },
];

export function CheckBoxPage() {
  const [accepted, setAccepted] = useState(true);
  const [triVal, setTriVal] = useState<boolean | null>(null);
  const [events, setEvents] = useState<string[]>([]);

  const handleBasicChange = (next: boolean) => {
    setAccepted(next);
    setEvents((prev) => [`CheckBox changed to: ${String(next)}`, ...prev].slice(0, 5));
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "CheckBox", icon: "check_box" },
              ]}
            />
            <Text as="h1" variant="h2">
              CheckBox
            </Text>
            <Text variant="body2" muted>
              Accessible boolean and tri-state checkbox supporting indeterminate visuals, read-only locking, disabled states, and ref forwarding.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Basic CheckBox"
              description="Bind checked and onChange for controlled boolean state."
            >
              <Stack gap={10}>
                <CheckBox
                  checked={accepted}
                  onChange={handleBasicChange}
                  label="Receive weekly changelog digest"
                />
                <Text variant="caption" muted>
                  Value: <code>{String(accepted)}</code>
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
              id="tristate"
              title="Tri-State CheckBox"
              description="Enable triState to cycle through false → null (indeterminate) → true → false with aria-checked='mixed'."
            >
              <Stack gap={10}>
                <CheckBox
                  triState
                  checked={triVal}
                  onChange={setTriVal}
                  label="Tri-state filter (click to cycle)"
                />
                <Text variant="caption" muted>
                  Current state: <code>{triVal === null ? "null (indeterminate)" : String(triVal)}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="indeterminate"
              title="Indeterminate State"
              description="Use indeterminate directly for parent checkboxes summarizing partial child selection."
            >
              <CheckBox
                checked={false}
                indeterminate
                onChange={() => {}}
                label="Indeterminate summary checkbox"
              />
            </DemoSection>

            <DemoSection
              id="disabled-and-readonly"
              title="Disabled & Read-Only"
              description="Disable interaction or lock value changes while retaining focusability with readOnly."
            >
              <Stack gap={10}>
                <CheckBox checked={false} disabled label="Disabled (unchecked)" />
                <CheckBox checked disabled label="Disabled (checked)" />
                <CheckBox checked={false} indeterminate disabled label="Disabled (indeterminate)" />
                <CheckBox checked readOnly onChange={() => {}} label="Read-only (locked checked)" />
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Standard native checkbox keyboard support."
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
            { id: "tristate", label: "Tri-State" },
            { id: "indeterminate", label: "Indeterminate" },
            { id: "disabled-and-readonly", label: "Disabled & Read-Only" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
