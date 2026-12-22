import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  RadioButtonList,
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
  { key: "Tab", action: "Move focus into or out of the radio group." },
  { key: "ArrowDown / ArrowRight", action: "Select and focus the next enabled radio option." },
  { key: "ArrowUp / ArrowLeft", action: "Select and focus the previous enabled radio option." },
  { key: "Home / End", action: "Select and focus the first or last enabled radio option." },
  { key: "Space", action: "Select the focused radio option if unselected." },
];

export function RadioButtonListPage() {
  const [plan, setPlan] = useState<string>("pro");
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [layoutVal, setLayoutVal] = useState<string>("us-east");
  const [nullableVal, setNullableVal] = useState<string | null>(null);
  const [templateVal, setTemplateVal] = useState<string>("standard");
  const [events, setEvents] = useState<string[]>([]);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "RadioButtonList", icon: "radio_button_checked" },
              ]}
            />
            <Text as="h1" variant="h2">
              RadioButtonList
            </Text>
            <Text variant="body2" muted>
              Mutually exclusive radio group supporting vertical and horizontal layouts, custom spacing/wrapping, nullable values, custom item templates, and Home/End keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Basic RadioButtonList"
              description="Standard vertical radio list with change tracking."
            >
              <Stack gap={10}>
                <RadioButtonList
                  value={plan}
                  onChange={(v) => {
                    setPlan(v);
                    setEvents((prev) => [`Selected: ${v}`, ...prev].slice(0, 5));
                  }}
                  options={[
                    { value: "free", label: "Free — Personal projects" },
                    { value: "pro", label: "Pro — Unlimited deployments" },
                    { value: "enterprise", label: "Enterprise — Dedicated SLA" },
                  ]}
                />
                <Text variant="caption" muted>
                  Selected: <code>{plan}</code>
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
              id="orientation-and-layout"
              title="Orientation & Layout"
              description="Switch between horizontal and vertical orientation and customize gap, wrap, align, and justify."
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
                <RadioButtonList
                  orientation={orientation}
                  gap={20}
                  wrap
                  value={layoutVal}
                  onChange={setLayoutVal}
                  options={[
                    { value: "us-east", label: "US East (Virginia)" },
                    { value: "eu-west", label: "EU West (Frankfurt)" },
                    { value: "ap-south", label: "AP South (Mumbai)" },
                    { value: "ap-east", label: "AP East (Tokyo)" },
                  ]}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="nullable-value"
              title="Nullable Value"
              description="Start with value={null} for unselected state and clear programmatically."
            >
              <Stack gap={10}>
                <RadioButtonList
                  orientation="horizontal"
                  value={nullableVal}
                  onChange={setNullableVal}
                  options={[
                    { value: "yes", label: "Yes" },
                    { value: "no", label: "No" },
                    { value: "maybe", label: "Maybe" },
                  ]}
                />
                <Stack orientation="horizontal" gap={12} align="center">
                  <Text variant="caption" muted>
                    Current value: <code>{nullableVal ?? "null"}</code>
                  </Text>
                  <Button
                    size="xs"
                    variant="outlined"
                    disabled={nullableVal === null}
                    onClick={() => setNullableVal(null)}
                  >
                    Clear selection
                  </Button>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="disabled-and-readonly"
              title="Disabled, Hidden & Read-Only"
              description="Disable individual options, hide options with visible={false}, or lock the group with disabled/readOnly."
            >
              <Stack gap={14}>
                <RadioButtonList
                  orientation="horizontal"
                  value="a"
                  onChange={() => {}}
                  options={[
                    { value: "a", label: "Enabled" },
                    { value: "b", label: "Disabled Item", disabled: true },
                    { value: "c", label: "Hidden Item", visible: false },
                    { value: "d", label: "Also Enabled" },
                  ]}
                />
                <RadioButtonList
                  orientation="horizontal"
                  readOnly
                  value="locked"
                  onChange={() => {}}
                  options={[
                    { value: "locked", label: "Read-only (locked)" },
                    { value: "other", label: "Cannot select" },
                  ]}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-template"
              title="Custom Option Template"
              description="Use renderOption to display badges or metadata alongside radio options."
            >
              <RadioButtonList
                value={templateVal}
                onChange={setTemplateVal}
                options={[
                  { value: "economy", label: "Economy Shipping" },
                  { value: "standard", label: "Standard Shipping" },
                  { value: "express", label: "Express Overnight" },
                ]}
                renderOption={(opt, checked) => (
                  <Stack orientation="horizontal" gap={8} align="center">
                    <span>{opt.label}</span>
                    {opt.value === "standard" ? (
                      <Badge severity={checked ? "primary" : "info"} size="xs">
                        Recommended
                      </Badge>
                    ) : null}
                  </Stack>
                )}
              />
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Combines native radio arrow navigation with Home/End shortcuts."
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
            { id: "basic", label: "Basic" },
            { id: "orientation-and-layout", label: "Orientation & Layout" },
            { id: "nullable-value", label: "Nullable Value" },
            { id: "disabled-and-readonly", label: "Disabled & Read-Only" },
            { id: "custom-template", label: "Custom Template" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
