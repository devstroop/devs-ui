import { useRef, useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  FormField,
  Stack,
  Text,
  TextBox,
  Toc,
  type TextBoxSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: { label: string; size: TextBoxSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

export function TextBoxPage() {
  const [basic, setBasic] = useState("edge-worker-01");
  const [sizeVal, setSizeVal] = useState("api.devstroop.io");
  const [adorned, setAdorned] = useState("sk_live_98ab21");
  const [immediateVal, setImmediateVal] = useState("Updates on every keystroke");
  const [deferredVal, setDeferredVal] = useState("Commits on blur or Enter");
  const [limited, setLimited] = useState("DEV-42");
  const [email, setEmail] = useState("");
  const [acOff, setAcOff] = useState("");
  const [acOrg, setAcOrg] = useState("");
  const [invalidVal, setInvalidVal] = useState("bad host name");
  const focusRef = useRef<HTMLInputElement>(null);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "TextBox", icon: "text_fields" },
              ]}
            />
            <Text as="h1" variant="h2">
              TextBox
            </Text>
            <Text variant="body2" muted>
              Single-line text input with four control sizes, leading icons, trailing adornments, clear button, blur trimming, immediate or deferred updates, maxLength, and browser autocomplete support.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-and-clearable"
              title="Basic & Clearable"
              description="Bind value and onChange with clearable to allow one-click or Escape clearing."
            >
              <Stack gap={8}>
                <FormField label="Service Name">
                  <TextBox
                    value={basic}
                    onChange={setBasic}
                    clearable
                    placeholder="Enter service name…"
                  />
                </FormField>
                <Text variant="caption" muted>
                  Current value: <code>{basic || '""'}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) across plain inputs and icon-adorned boxes."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <TextBox size={size} value={sizeVal} onChange={setSizeVal} />
                    </div>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <TextBox
                        size={size}
                        leadingIcon="dns"
                        clearable
                        value={sizeVal}
                        onChange={setSizeVal}
                      />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="adornments-and-mono"
              title="Leading Icon, Trailing Adornment & Monospace"
              description="Combine leadingIcon, trailing slots, and mono typography for tokens, domains, or identifiers."
            >
              <FormField label="API Token">
                <TextBox
                  mono
                  leadingIcon="key"
                  clearable
                  value={adorned}
                  onChange={setAdorned}
                  trailing={
                    <Badge size="xs" severity="info">
                      live
                    </Badge>
                  }
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="immediate-and-trim"
              title="Immediate vs Deferred & Trim on Blur"
              description="Toggle immediate (default true) to commit on every keystroke or defer until blur/Enter, and enable trim to strip leading and trailing whitespace."
            >
              <Stack gap={12}>
                <FormField
                  label="Immediate (immediate=true)"
                  helperText={`Live value: "${immediateVal}"`}
                >
                  <TextBox
                    immediate
                    trim
                    value={immediateVal}
                    onChange={setImmediateVal}
                    placeholder="Type here…"
                  />
                </FormField>
                <FormField
                  label="Deferred (immediate=false, trim=true)"
                  helperText={`Committed value: "${deferredVal}"`}
                >
                  <TextBox
                    immediate={false}
                    trim
                    value={deferredVal}
                    onChange={setDeferredVal}
                    placeholder="Press Enter or blur to commit…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="maxlength"
              title="Maximum Length"
              description="Enforce character limits with maxLength."
            >
              <FormField
                label="Project Code (maxLength=10)"
                helperText={`${limited.length} / 10 characters`}
              >
                <TextBox
                  mono
                  maxLength={10}
                  value={limited}
                  onChange={setLimited}
                  placeholder="Up to 10 chars"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="autocomplete"
              title="Browser AutoComplete"
              description="Pass standard HTML autoComplete tokens such as off, email, or organization to control browser autofill."
            >
              <Stack gap={12}>
                <FormField label="Disabled AutoComplete (autoComplete='off')">
                  <TextBox
                    autoComplete="off"
                    value={acOff}
                    onChange={setAcOff}
                    placeholder="No browser suggestions"
                  />
                </FormField>
                <FormField label="Work Email (autoComplete='email')">
                  <TextBox
                    type="email"
                    autoComplete="email"
                    leadingIcon="mail"
                    value={email}
                    onChange={setEmail}
                    placeholder="you@company.com"
                  />
                </FormField>
                <FormField label="Organization (autoComplete='organization')">
                  <TextBox
                    autoComplete="organization"
                    leadingIcon="business"
                    value={acOrg}
                    onChange={setAcOrg}
                    placeholder="Company name"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="states-and-ref"
              title="Validation, Disabled, Read-Only & Focus Ref"
              description="Highlight errors with invalid, lock editing with disabled or readOnly, and focus imperatively via ref."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} align="center">
                  <Button size="sm" onClick={() => focusRef.current?.focus()}>
                    Focus Input via Ref
                  </Button>
                </Stack>
                <FormField
                  label="Hostname"
                  error={invalidVal.includes(" ") ? "Hostnames cannot contain spaces." : undefined}
                >
                  <TextBox
                    ref={focusRef}
                    invalid={invalidVal.includes(" ")}
                    value={invalidVal}
                    onChange={setInvalidVal}
                  />
                </FormField>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <TextBox disabled value="Disabled value" onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <TextBox readOnly value="Selectable read-only text" onChange={() => {}} />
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
            { id: "basic-and-clearable", label: "Basic & Clearable" },
            { id: "sizes", label: "Sizes" },
            { id: "adornments-and-mono", label: "Adornments & Mono" },
            { id: "immediate-and-trim", label: "Immediate & Trim" },
            { id: "maxlength", label: "Maximum Length" },
            { id: "autocomplete", label: "Browser AutoComplete" },
            { id: "states-and-ref", label: "States & Focus Ref" },
          ]}
        />
      </aside>
    </div>
  );
}
