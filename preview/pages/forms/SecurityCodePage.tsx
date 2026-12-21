import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  Numeric,
  SecurityCode,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  TextBox,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab / Shift + Tab", action: "Move focus between individual character boxes." },
  { key: "ArrowLeft / ArrowRight", action: "Move focus to the previous or next character box." },
  { key: "Backspace", action: "Clear the current character, or jump back when empty." },
  { key: "Paste (Ctrl/Cmd + V)", action: "Distribute pasted characters across subsequent boxes." },
];

export function SecurityCodePage() {
  const [count, setCount] = useState<number | null>(4);
  const [gap, setGap] = useState("0.5rem");
  const [disabled, setDisabled] = useState(false);

  const [alpha, setAlpha] = useState("");
  const [numeric, setNumeric] = useState("123456");
  const [password, setPassword] = useState("9876");
  const [bound, setBound] = useState("sa4f");
  const firstRef = useRef<HTMLInputElement>(null);

  const effectiveCount = Math.min(8, Math.max(1, count ?? 4));

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "SecurityCode", icon: "pin" },
              ]}
            />
            <Text as="h1" variant="h2">
              SecurityCode
            </Text>
            <Text variant="body2" muted>
              Multi-box input for one-time passwords (OTP), PINs, and verification codes with paste distribution, configurable gap, and keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="configurator"
              title="Configurator"
              description="Adjust count (1–8), spacing gap, and disabled state across the examples below."
            >
              <Card variant="outlined" padding="sm">
                <Stack orientation="horizontal" gap={24} align="end" wrap>
                  <FormField label="Count">
                    <Numeric
                      value={effectiveCount}
                      min={1}
                      max={8}
                      onChange={(v) => setCount(v)}
                      aria-label="Character count"
                    />
                  </FormField>
                  <FormField label="Gap">
                    <TextBox
                      value={gap}
                      onChange={setGap}
                      aria-label="Spacing gap"
                    />
                  </FormField>
                  <FormField label="Disabled">
                    <Switch
                      checked={disabled}
                      onChange={setDisabled}
                      aria-label="Disable security codes"
                    />
                  </FormField>
                </Stack>
              </Card>
            </DemoSection>

            <DemoSection
              id="types"
              title="Alphanumeric, Numeric & Password Types"
              description="Choose type='alphanumeric', type='numeric' (default), or type='password' for masked PIN entry."
            >
              <Stack gap={16}>
                <FormField label="Alphanumeric (type='alphanumeric')">
                  <SecurityCode
                    ref={firstRef}
                    type="alphanumeric"
                    count={effectiveCount}
                    gap={gap}
                    disabled={disabled}
                    value={alpha}
                    onChange={setAlpha}
                    ariaLabel="Alphanumeric verification code"
                    inputAriaLabelFormat={(i, total) => `Character ${i + 1} of ${total}`}
                  />
                </FormField>
                <FormField label="Numeric OTP (type='numeric')">
                  <SecurityCode
                    type="numeric"
                    count={effectiveCount}
                    gap={gap}
                    disabled={disabled}
                    value={numeric}
                    onChange={setNumeric}
                    ariaLabel="Numeric OTP code"
                    inputAriaLabelFormat={(i, total) => `Digit ${i + 1} of ${total}`}
                  />
                </FormField>
                <FormField label="Masked Password PIN (type='password')">
                  <SecurityCode
                    type="password"
                    count={effectiveCount}
                    gap={gap}
                    disabled={disabled}
                    value={password}
                    onChange={setPassword}
                    ariaLabel="Security PIN"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="bind-value"
              title="Bind Value"
              description="Pre-populate and inspect the combined code string as characters change."
            >
              <FormField label="Verification Code" helperText={`Bound value: "${bound}"`}>
                <SecurityCode
                  type="alphanumeric"
                  count={effectiveCount}
                  gap={gap}
                  disabled={disabled}
                  value={bound}
                  onChange={setBound}
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="states-and-ref"
              title="Read-Only & Focus Ref"
              description="Lock edits with readOnly and focus the first input programmatically via ref."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => firstRef.current?.focus()}>
                    Focus First Box via Ref
                  </Button>
                </Stack>
                <FormField label="Read-only">
                  <SecurityCode
                    count={4}
                    readOnly
                    value="4821"
                    onChange={() => {}}
                    ariaLabel="Read-only code"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation & Paste"
              description="Keyboard and clipboard interactions for rapid code entry."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key / Action</TableHeaderCell>
                    <TableHeaderCell>Behavior</TableHeaderCell>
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
            { id: "configurator", label: "Configurator" },
            { id: "types", label: "Input Types" },
            { id: "bind-value", label: "Bind Value" },
            { id: "states-and-ref", label: "Read-Only & Focus Ref" },
            { id: "keyboard-navigation", label: "Keyboard & Paste" },
          ]}
        />
      </aside>
    </div>
  );
}
