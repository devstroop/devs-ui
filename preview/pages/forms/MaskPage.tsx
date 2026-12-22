import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  Mask,
  Stack,
  TemplateForm,
  Text,
  Toc,
  type MaskSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: { label: string; size: MaskSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

export function MaskPage() {
  const [phone, setPhone] = useState("(555) 123-4567");
  const [card, setCard] = useState("4532 1100 8821 0042");
  const [ssn, setSsn] = useState("123-45-6789");
  const [dateStr, setDateStr] = useState("12/21/2026");
  const [sizeVal, setSizeVal] = useState("(800) 555-0199");
  const [hex, setHex] = useState("A1-B2");
  const [productKey, setProductKey] = useState("DEV-2026-AB");
  const [immediateVal, setImmediateVal] = useState("555-0100");
  const [deferredVal, setDeferredVal] = useState("555-0199");
  const [events, setEvents] = useState<string[]>([]);
  const [formPhone, setFormPhone] = useState("");
  const [formCard, setFormCard] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [invalidPhone, setInvalidPhone] = useState("(555) 12");
  const focusRef = useRef<HTMLInputElement>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Mask", icon: "pin" },
              ]}
            />
            <Text as="h1" variant="h2">
              Mask
            </Text>
            <Text variant="body2" muted>
              Pattern-formatted text input for structured data like phone numbers, credit cards, dates, and product keys, with custom regex character filtering, four control sizes, and immediate or deferred updates.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="common-formats"
              title="Common Formats"
              description="Use 9 for digits, a for letters, * for alphanumeric slots, and any other character as a literal separator."
            >
              <Stack gap={12}>
                <FormField label="Telephone — (999) 999-9999">
                  <Mask
                    mask="(999) 999-9999"
                    placeholder="(000) 000-0000"
                    value={phone}
                    onChange={setPhone}
                  />
                </FormField>
                <FormField label="Credit Card — 9999 9999 9999 9999">
                  <Mask
                    mask="9999 9999 9999 9999"
                    placeholder="0000 0000 0000 0000"
                    value={card}
                    onChange={setCard}
                  />
                </FormField>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="SSN — 999-99-9999">
                      <Mask mask="999-99-9999" placeholder="000-00-0000" value={ssn} onChange={setSsn} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Date — 99/99/9999">
                      <Mask mask="99/99/9999" placeholder="MM/DD/YYYY" value={dateStr} onChange={setDateStr} />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to align with surrounding form inputs."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, maxWidth: 320 }}>
                      <Mask size={size} mask="(999) 999-9999" value={sizeVal} onChange={setSizeVal} />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-patterns"
              title="Custom characterPattern & pattern"
              description="Restrict accepted characters with characterPattern (takes precedence over pattern) or strip unwanted characters with pattern."
            >
              <Stack gap={12}>
                <FormField label='Hex Pair — mask="**-**", characterPattern="[0-9a-fA-F]"'>
                  <Mask
                    mask="**-**"
                    characterPattern="[0-9a-fA-F]"
                    value={hex}
                    onChange={setHex}
                  />
                </FormField>
                <FormField label='License Key — mask="aaa-9999-aa"'>
                  <Mask
                    mask="aaa-9999-aa"
                    placeholder="ABC-0000-XY"
                    value={productKey}
                    onChange={setProductKey}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="immediate-and-events"
              title="Immediate vs Deferred Updates"
              description="Push formatted changes on every keystroke (immediate=true) or commit on blur/Enter (immediate=false)."
            >
              <Stack gap={12}>
                <FormField label="Immediate (immediate=true)">
                  <Mask
                    immediate
                    mask="999-9999"
                    value={immediateVal}
                    onChange={(v) => {
                      setImmediateVal(v);
                      logEvent(`immediate -> ${v}`);
                    }}
                  />
                </FormField>
                <FormField label="Deferred (immediate=false)">
                  <Mask
                    immediate={false}
                    mask="999-9999"
                    value={deferredVal}
                    onChange={(v) => {
                      setDeferredVal(v);
                      logEvent(`deferred (blur/Enter) -> ${v}`);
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
              id="form-integration"
              title="TemplateForm Integration"
              description="Combine Mask fields inside a TemplateForm with submit and reset actions."
            >
              <TemplateForm
                onValidSubmit={() =>
                  setSubmitted(JSON.stringify({ phone: formPhone, card: formCard }))
                }
                onReset={() => {
                  setFormPhone("");
                  setFormCard("");
                  setSubmitted(null);
                }}
              >
                <Stack gap={12}>
                  <FormField label="Telephone">
                    <Mask
                      mask="(***) ***-****"
                      characterPattern="[0-9]"
                      placeholder="(000) 000-0000"
                      value={formPhone}
                      onChange={setFormPhone}
                    />
                  </FormField>
                  <FormField label="Card Number">
                    <Mask
                      mask="**** **** **** ****"
                      characterPattern="[0-9]"
                      placeholder="0000 0000 0000 0000"
                      value={formCard}
                      onChange={setFormCard}
                    />
                  </FormField>
                  <Stack orientation="horizontal" gap={8}>
                    <Button type="submit" icon="save" size="sm">
                      Save
                    </Button>
                    <Button type="reset" variant="outlined" size="sm">
                      Reset
                    </Button>
                  </Stack>
                  {submitted ? (
                    <Text variant="caption" muted>
                      Submitted: <code>{submitted}</code>
                    </Text>
                  ) : null}
                </Stack>
              </TemplateForm>
            </DemoSection>

            <DemoSection
              id="states-and-ref"
              title="Validation, Disabled, Read-Only & Focus Ref"
              description="Validate incomplete masks with invalid, lock editing with disabled or readOnly, and focus via ref."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => focusRef.current?.focus()}>
                    Focus Mask via Ref
                  </Button>
                </Stack>
                <FormField
                  label="Incomplete Phone"
                  error={invalidPhone.length < 14 ? "Enter all 10 digits." : undefined}
                >
                  <Mask
                    ref={focusRef}
                    invalid={invalidPhone.length < 14}
                    mask="(999) 999-9999"
                    value={invalidPhone}
                    onChange={setInvalidPhone}
                  />
                </FormField>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <Mask disabled mask="(999) 999-9999" value="(555) 010-2026" onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <Mask readOnly mask="999-99-9999" value="123-45-6789" onChange={() => {}} />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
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
            { id: "common-formats", label: "Common Formats" },
            { id: "sizes", label: "Sizes" },
            { id: "custom-patterns", label: "Custom Patterns" },
            { id: "immediate-and-events", label: "Immediate & Events" },
            { id: "form-integration", label: "Form Integration" },
            { id: "states-and-ref", label: "States & Focus Ref" },
          ]}
        />
      </aside>
    </div>
  );
}
