import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  FormField,
  Password,
  Stack,
  Text,
  Toc,
  type PasswordSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: { label: string; size: PasswordSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

export function PasswordPage() {
  const [secret, setSecret] = useState("s3cr3t-token");
  const [noReveal, setNoReveal] = useState("masked-only");
  const [sizeVal, setSizeVal] = useState("p@ssw0rd!");
  const [noAutoComplete, setNoAutoComplete] = useState("");
  const [immediateVal, setImmediateVal] = useState("live-key");
  const [deferredVal, setDeferredVal] = useState("blur-key");
  const [events, setEvents] = useState<string[]>([]);
  const [newPwd, setNewPwd] = useState("hunter2");
  const [confirmPwd, setConfirmPwd] = useState("hunter3");
  const focusRef = useRef<HTMLInputElement>(null);

  const mismatch = confirmPwd.length > 0 && confirmPwd !== newPwd;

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
                { label: "Password", icon: "password" },
              ]}
            />
            <Text as="h1" variant="h2">
              Password
            </Text>
            <Text variant="body2" muted>
              Masked password input with optional visibility toggle, four control sizes, browser autocomplete defaults, immediate or deferred updates, and read-only reveal support.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-and-reveal"
              title="Basic & Reveal Toggle"
              description="By default allowReveal renders an accessible show/hide button; set allowReveal={false} to keep input permanently masked."
            >
              <Stack gap={12}>
                <FormField label="API Secret (allowReveal=true)">
                  <Password
                    value={secret}
                    onChange={setSecret}
                    placeholder="Enter API secret…"
                  />
                </FormField>
                <FormField label="Strict Masked (allowReveal=false)">
                  <Password
                    allowReveal={false}
                    value={noReveal}
                    onChange={setNoReveal}
                    placeholder="Enter password…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to match standard forms or compact dialogs."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, maxWidth: 340 }}>
                      <Password size={size} value={sizeVal} onChange={setSizeVal} />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="autocomplete"
              title="AutoComplete Control"
              description='Defaults to autoComplete="new-password" to prevent unintended credential autofill; override with "current-password" or "off".'
            >
              <FormField label='One-Time Recovery Key (autoComplete="off")'>
                <Password
                  autoComplete="off"
                  value={noAutoComplete}
                  onChange={setNoAutoComplete}
                  placeholder="Paste recovery key…"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="immediate-and-events"
              title="Immediate vs Deferred Updates"
              description="Compare keystroke-level updates (immediate=true) with blur/Enter commits (immediate=false)."
            >
              <Stack gap={12}>
                <FormField label="Immediate (immediate=true)">
                  <Password
                    immediate
                    value={immediateVal}
                    onChange={(v) => {
                      setImmediateVal(v);
                      logEvent(`immediate -> ${v.length} chars`);
                    }}
                  />
                </FormField>
                <FormField label="Deferred (immediate=false)">
                  <Password
                    immediate={false}
                    value={deferredVal}
                    onChange={(v) => {
                      setDeferredVal(v);
                      logEvent(`deferred (blur/Enter) -> ${v.length} chars`);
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
              id="validation"
              title="Confirmation Validation"
              description="Pair invalid with FormField error to surface password mismatch or policy feedback."
            >
              <Stack gap={12}>
                <FormField label="New Password">
                  <Password value={newPwd} onChange={setNewPwd} />
                </FormField>
                <FormField
                  label="Confirm Password"
                  error={mismatch ? "Passwords do not match." : undefined}
                >
                  <Password
                    invalid={mismatch}
                    value={confirmPwd}
                    onChange={setConfirmPwd}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="states-and-ref"
              title="Disabled, Read-Only & Focus Ref"
              description="Read-only locks editing while keeping the reveal button usable; disabled locks both."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8}>
                  <Button size="sm" onClick={() => focusRef.current?.focus()}>
                    Focus Password via Ref
                  </Button>
                </Stack>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only (reveal stays active)">
                      <Password
                        ref={focusRef}
                        readOnly
                        value="read-only-api-key"
                        onChange={() => {}}
                      />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <Password disabled value="locked-secret" onChange={() => {}} />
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
            { id: "basic-and-reveal", label: "Basic & Reveal Toggle" },
            { id: "sizes", label: "Sizes" },
            { id: "autocomplete", label: "AutoComplete Control" },
            { id: "immediate-and-events", label: "Immediate & Events" },
            { id: "validation", label: "Confirmation Validation" },
            { id: "states-and-ref", label: "States & Focus Ref" },
          ]}
        />
      </aside>
    </div>
  );
}
