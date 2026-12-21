import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  ColorPicker,
  FormField,
  Numeric,
  SignaturePad,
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
  type SignaturePadHandle,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_SHORTCUTS = [
  { key: "Tab / Shift + Tab", action: "Move focus to or away from the signature canvas." },
  { key: "Delete / Backspace", action: "Clear the signature when focused and allowClear is enabled." },
];

export function SignaturePadPage({ onAction }: { onAction: (msg: string) => void }) {
  const [sig, setSig] = useState<string | null>(null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState<number | null>(2);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [allowClear, setAllowClear] = useState(true);
  const padRef = useRef<SignaturePadHandle>(null);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "SignaturePad", icon: "draw" },
              ]}
            />
            <Text as="h1" variant="h2">
              SignaturePad
            </Text>
            <Text variant="body2" muted>
              Canvas-based handwritten signature capture with pointer input, customizable stroke styling, PNG export via imperative ref, and keyboard clearing.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="configurator"
              title="Configurator"
              description="Adjust stroke color, stroke width, disabled, read-only, and allowClear behavior live."
            >
              <Card variant="outlined" padding="sm">
                <Stack orientation="horizontal" gap={24} align="end" wrap>
                  <FormField label="Stroke Color">
                    <ColorPicker
                      value={strokeColor}
                      onChange={setStrokeColor}
                      aria-label="Stroke color"
                    />
                  </FormField>
                  <FormField label="Stroke Width">
                    <Numeric
                      value={strokeWidth ?? 2}
                      min={1}
                      max={10}
                      onChange={setStrokeWidth}
                      aria-label="Stroke width"
                    />
                  </FormField>
                  <FormField label="Disabled">
                    <Switch
                      checked={disabled}
                      onChange={setDisabled}
                      aria-label="Disable signature pad"
                    />
                  </FormField>
                  <FormField label="ReadOnly">
                    <Switch
                      checked={readOnly}
                      onChange={setReadOnly}
                      aria-label="Read-only signature pad"
                    />
                  </FormField>
                  <FormField label="AllowClear">
                    <Switch
                      checked={allowClear}
                      onChange={setAllowClear}
                      aria-label="Allow clearing signature"
                    />
                  </FormField>
                </Stack>
              </Card>
            </DemoSection>

            <DemoSection
              id="interactive-pad"
              title="Interactive Pad with Imperative Ref"
              description="Draw using mouse, touch, or pen. Call ref.clear() or ref.toDataURL() directly."
            >
              <Stack gap={12}>
                <SignaturePad
                  ref={padRef}
                  value={sig}
                  width={480}
                  height={180}
                  placeholder="Sign here"
                  strokeColor={strokeColor}
                  strokeWidth={strokeWidth ?? 2}
                  disabled={disabled}
                  readOnly={readOnly}
                  allowClear={allowClear}
                  ariaLabel="Contract signature pad"
                  onChange={(url) => {
                    setSig(url);
                    if (url) onAction("Signature captured");
                  }}
                  clearLabel="Reset"
                  clearAriaLabel="Reset signature"
                />
                <Stack orientation="horizontal" gap={8} align="center" wrap>
                  <Button size="sm" onClick={() => padRef.current?.clear()}>
                    Clear via Ref
                  </Button>
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() => {
                      const data = padRef.current?.toDataURL("image/png");
                      onAction(data ? `Exported PNG (${data.length} chars)` : "No signature");
                    }}
                  >
                    Export PNG via Ref
                  </Button>
                  <Text variant="caption" muted>
                    {sig ? `Captured (${sig.length} chars)` : "No signature yet"}
                  </Text>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard support for focusing and clearing the signature canvas."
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
            { id: "configurator", label: "Configurator" },
            { id: "interactive-pad", label: "Interactive Pad" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
