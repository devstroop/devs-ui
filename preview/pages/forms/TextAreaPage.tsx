import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  Stack,
  Text,
  TextArea,
  Toc,
  type TextAreaSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: { label: string; size: TextAreaSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

export function TextAreaPage() {
  const [basic, setBasic] = useState("Release v2.4.0 rollout checklist\n- Verify edge PoPs\n- Run smoke tests");
  const [sizeVal, setSizeVal] = useState("Compact notes for this control size.");
  const [autoNotes, setAutoNotes] = useState("Type multiple lines to watch the height grow automatically.");
  const [monoJson, setMonoJson] = useState('{\n  "region": "ap-south",\n  "replicas": 3\n}');
  const [limited, setLimited] = useState("Short summary");
  const [fixedCols, setFixedCols] = useState("3 rows x 36 cols");
  const [immediateVal, setImmediateVal] = useState("Live updates");
  const [deferredVal, setDeferredVal] = useState("Commits on blur");
  const [events, setEvents] = useState<string[]>([]);
  const [invalidVal, setInvalidVal] = useState("");
  const focusRef = useRef<HTMLTextAreaElement>(null);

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
                { label: "TextArea", icon: "notes" },
              ]}
            />
            <Text as="h1" variant="h2">
              TextArea
            </Text>
            <Text variant="body2" muted>
              Multi-line text input with four control sizes, automatic height growth, monospace mode, character limits, rows/cols sizing, immediate or deferred updates, and validation states.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Basic & Placeholder"
              description="Bind value and onChange for multi-line editing with live character and line counts."
            >
              <Stack gap={8}>
                <FormField label="Deployment Notes">
                  <TextArea
                    rows={4}
                    value={basic}
                    onChange={setBasic}
                    placeholder="Write deployment notes…"
                  />
                </FormField>
                <Text variant="caption" muted>
                  {basic.length} characters · {basic ? basic.split("\n").length : 0} lines
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to adjust typography and padding density."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="start" wrap>
                    <div style={{ width: 120, paddingTop: 6 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <TextArea size={size} rows={2} value={sizeVal} onChange={setSizeVal} />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="auto-resize-and-mono"
              title="Auto-Resize & Monospace"
              description="Enable autoResize to expand vertically with content, and mono for code or structured configs."
            >
              <Stack gap={12}>
                <FormField label="Auto-Resizing Notes">
                  <TextArea
                    autoResize
                    rows={2}
                    value={autoNotes}
                    onChange={setAutoNotes}
                    placeholder="Keep pressing Enter…"
                  />
                </FormField>
                <FormField label="JSON Config (mono=true)">
                  <TextArea
                    mono
                    rows={4}
                    value={monoJson}
                    onChange={setMonoJson}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="maxlength-and-dimensions"
              title="MaxLength & Rows / Cols"
              description="Restrict input length with maxLength and specify explicit rows and cols dimensions."
            >
              <Stack gap={12}>
                <FormField
                  label="Summary (maxLength=140)"
                  helperText={`${limited.length} / 140 characters`}
                >
                  <TextArea
                    rows={3}
                    maxLength={140}
                    value={limited}
                    onChange={setLimited}
                    placeholder="Up to 140 characters…"
                  />
                </FormField>
                <FormField label="Fixed Columns (rows=3, cols=36)">
                  <TextArea
                    rows={3}
                    cols={36}
                    style={{ width: "auto" }}
                    value={fixedCols}
                    onChange={setFixedCols}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="immediate-and-events"
              title="Immediate vs Deferred Updates"
              description="Compare live keystroke updates (immediate=true) against blur-committed updates (immediate=false)."
            >
              <Stack gap={12}>
                <FormField label="Immediate (immediate=true)">
                  <TextArea
                    rows={2}
                    immediate
                    value={immediateVal}
                    onChange={(v) => {
                      setImmediateVal(v);
                      logEvent(`immediate -> "${v}"`);
                    }}
                  />
                </FormField>
                <FormField label="Deferred (immediate=false)">
                  <TextArea
                    rows={2}
                    immediate={false}
                    value={deferredVal}
                    onChange={(v) => {
                      setDeferredVal(v);
                      logEvent(`deferred (blur) -> "${v}"`);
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
              description="Mark invalid inputs, lock editing with disabled or readOnly, and focus programmatically via ref."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => focusRef.current?.focus()}>
                    Focus TextArea via Ref
                  </Button>
                </Stack>
                <FormField
                  label="Incident Summary (required)"
                  required
                  error={!invalidVal.trim() ? "Please provide a brief incident summary." : undefined}
                >
                  <TextArea
                    ref={focusRef}
                    rows={3}
                    invalid={!invalidVal.trim()}
                    value={invalidVal}
                    onChange={setInvalidVal}
                    placeholder="Describe what happened…"
                  />
                </FormField>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <TextArea disabled rows={3} value="Disabled textarea content" onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <TextArea readOnly rows={3} value="Selectable read-only content" onChange={() => {}} />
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
            { id: "basic", label: "Basic & Placeholder" },
            { id: "sizes", label: "Sizes" },
            { id: "auto-resize-and-mono", label: "Auto-Resize & Mono" },
            { id: "maxlength-and-dimensions", label: "MaxLength & Rows/Cols" },
            { id: "immediate-and-events", label: "Immediate & Events" },
            { id: "states-and-ref", label: "States & Focus Ref" },
          ]}
        />
      </aside>
    </div>
  );
}
