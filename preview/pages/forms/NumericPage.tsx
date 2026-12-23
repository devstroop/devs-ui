import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  Numeric,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type NumericSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: { label: string; size: NumericSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate to the Numeric input." },
  { key: "ArrowUp", action: "Increase the value by step (clamped to max)." },
  { key: "ArrowDown", action: "Decrease the value by step (clamped to min)." },
  { key: "Home", action: "Jump to min when min is configured." },
  { key: "End", action: "Jump to max when max is configured." },
  { key: "Enter", action: "Commit the typed value in deferred mode (immediate=false)." },
];

export function NumericPage() {
  const [qty, setQty] = useState<number | null>(5);
  const [stepVal, setStepVal] = useState<number | null>(2.5);
  const [sizeVal, setSizeVal] = useState<number | null>(42);
  const [price, setPrice] = useState<number | null>(129.5);
  const [pct, setPct] = useState<number | null>(15);
  const [weight, setWeight] = useState<number | null>(12.4);
  const [aligned, setAligned] = useState<number | null>(1024);
  const [customVal, setCustomVal] = useState<number | null>(2500);
  const [immediateVal, setImmediateVal] = useState<number | null>(10);
  const [deferredVal, setDeferredVal] = useState<number | null>(20);
  const [events, setEvents] = useState<string[]>([]);
  const [outOfRange, setOutOfRange] = useState<number | null>(150);
  const focusRef = useRef<HTMLInputElement>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  const parseShorthand = (raw: string): number | null => {
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed) return null;
    if (trimmed.endsWith("k")) {
      const n = Number(trimmed.slice(0, -1));
      return Number.isNaN(n) ? null : n * 1000;
    }
    const n = Number(trimmed);
    return Number.isNaN(n) ? null : n;
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Numeric", icon: "numbers" },
              ]}
            />
            <Text as="h1" variant="h2">
              Numeric
            </Text>
            <Text variant="body2" muted>
              Spinbutton numeric input with min/max clamping, step buttons, currency/percent/custom formatting, alignment, custom value parsing, four control sizes, and full keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-minmax-step"
              title="Basic, Min/Max & Step"
              description="Constrain input with min and max, and configure increment/decrement intervals via step."
            >
              <Stack gap={12}>
                <FormField label="Quantity (min=1, max=10)" helperText={`Value: ${qty ?? "null"}`}>
                  <Numeric
                    value={qty}
                    onChange={setQty}
                    min={1}
                    max={10}
                    step={1}
                    placeholder="Enter 1–10…"
                  />
                </FormField>
                <FormField label="Decimal Step (step=0.5)" helperText={`Value: ${stepVal ?? "null"}`}>
                  <Numeric
                    value={stepVal}
                    onChange={setStepVal}
                    min={0}
                    step={0.5}
                    placeholder="0.0"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to match standard forms or compact toolbars."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, maxWidth: 280 }}>
                      <Numeric size={size} value={sizeVal} onChange={setSizeVal} />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="formatted-values"
              title="Formatted Values"
              description="Display currency or percent formats, or supply formatValue for custom units while editing raw numbers on focus."
            >
              <Stack gap={12}>
                <FormField label="Unit Price (currency)">
                  <Numeric
                    value={price}
                    onChange={setPrice}
                    format="currency"
                    currency="USD"
                    step={0.5}
                    min={0}
                    textAlign="right"
                    upAriaLabel="Increase price"
                    downAriaLabel="Decrease price"
                  />
                </FormField>
                <FormField label="Discount (percent)">
                  <Numeric
                    format="percent"
                    value={pct}
                    onChange={setPct}
                    min={0}
                    max={100}
                    textAlign="right"
                  />
                </FormField>
                <FormField label="Package Weight (custom formatValue)">
                  <Numeric
                    value={weight}
                    onChange={setWeight}
                    step={0.1}
                    min={0}
                    formatValue={(v) => `${v.toFixed(1)} kg`}
                    textAlign="right"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="alignment-and-steppers"
              title="Text Alignment & Without Up/Down"
              description="Align text with textAlign and hide stepper buttons with showUpDown={false}."
            >
              <Stack orientation="horizontal" gap={12} wrap>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <FormField label="Left">
                    <Numeric textAlign="left" value={aligned} onChange={setAligned} />
                  </FormField>
                </div>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <FormField label="Center">
                    <Numeric textAlign="center" value={aligned} onChange={setAligned} />
                  </FormField>
                </div>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <FormField label="Right (no steppers)">
                    <Numeric
                      textAlign="right"
                      showUpDown={false}
                      value={aligned}
                      onChange={setAligned}
                    />
                  </FormField>
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-converter"
              title="Custom convertValue Parser"
              description='Pass convertValue to accept shorthand inputs such as "2.5k" → 2500.'
            >
              <FormField
                label='Budget (try typing "4.5k" and blurring)'
                helperText={`Parsed number: ${customVal ?? "null"}`}
              >
                <Numeric
                  value={customVal}
                  onChange={setCustomVal}
                  step={100}
                  convertValue={parseShorthand}
                  format="currency"
                  currency="USD"
                  immediate={false}
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="immediate-and-events"
              title="Immediate vs Deferred Updates"
              description="Push numeric changes on every keystroke (immediate=true) or commit on blur/Enter (immediate=false)."
            >
              <Stack gap={12}>
                <FormField label="Immediate (immediate=true)">
                  <Numeric
                    immediate
                    value={immediateVal}
                    onChange={(v) => {
                      setImmediateVal(v);
                      logEvent(`immediate -> ${v ?? "null"}`);
                    }}
                  />
                </FormField>
                <FormField label="Deferred (immediate=false)">
                  <Numeric
                    immediate={false}
                    value={deferredVal}
                    onChange={(v) => {
                      setDeferredVal(v);
                      logEvent(`deferred (blur/Enter) -> ${v ?? "null"}`);
                    }}
                  />
                </FormField>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Event Log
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
              id="states-and-ref"
              title="Validation, Disabled, Read-Only & Focus Ref"
              description="Out-of-range values automatically signal aria-invalid; lock editing with disabled or readOnly and focus via ref."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => focusRef.current?.focus()}>
                    Focus Numeric via Ref
                  </Button>
                </Stack>
                <FormField
                  label="Percentage (min=0, max=100, initial value=150)"
                  error={
                    outOfRange !== null && (outOfRange < 0 || outOfRange > 100)
                      ? "Value must be between 0 and 100."
                      : undefined
                  }
                >
                  <Numeric
                    ref={focusRef}
                    min={0}
                    max={100}
                    value={outOfRange}
                    onChange={setOutOfRange}
                  />
                </FormField>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <Numeric disabled value={100} onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <Numeric readOnly value={250} onChange={() => {}} />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard shortcuts for stepping, clamping, and editing numeric values."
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
            { id: "basic-minmax-step", label: "Basic, Min/Max & Step" },
            { id: "sizes", label: "Sizes" },
            { id: "formatted-values", label: "Formatted Values" },
            { id: "alignment-and-steppers", label: "Alignment & Steppers" },
            { id: "custom-converter", label: "Custom Converter" },
            { id: "immediate-and-events", label: "Immediate & Events" },
            { id: "states-and-ref", label: "States & Focus Ref" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
