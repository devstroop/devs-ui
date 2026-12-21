import { useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  EmailValidator,
  Fieldset,
  FormField,
  Icon,
  Label,
  RequiredValidator,
  Stack,
  TemplateForm,
  Text,
  TextBox,
  Toc,
  type TemplateFormHandle,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TemplateFormPage({ onAction }: { onAction: (msg: string) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [actionQuery, setActionQuery] = useState("");
  const [floatingVal, setFloatingVal] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [events, setEvents] = useState<string[]>([]);
  const formRef = useRef<TemplateFormHandle>(null);

  const log = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
    onAction(msg);
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "TemplateForm", icon: "assignment" },
              ]}
            />
            <Text as="h1" variant="h2">
              TemplateForm
            </Text>
            <Text variant="body2" muted>
              Form structure and validation orchestration using TemplateForm, Fieldset, FormField, and Label.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="validation-and-ref"
              title="TemplateForm Validation & Imperative Ref"
              description="Coordinate child validators on submit, trigger ref.validate() / ref.reset(), and handle valid or invalid submission callbacks."
            >
              <Stack gap={12}>
                <TemplateForm
                  ref={formRef}
                  onValidSubmit={() => log(`Valid submit: ${name} <${email}>`)}
                  onInvalidSubmit={({ invalidCount, errors }) =>
                    log(
                      `Invalid submit (${invalidCount}): ${errors.length ? errors.join(", ") : "no messages"}`,
                    )
                  }
                  onReset={() => {
                    setName("");
                    setEmail("");
                    log("Form reset");
                  }}
                >
                  <Fieldset
                    legend="Contact Details"
                    icon="person"
                    collapsible
                    collapsed={collapsed}
                    onCollapsedChange={setCollapsed}
                    summaryTemplate={<Label text="Expand to edit contact details" muted />}
                  >
                    <Stack gap={12}>
                      <FormField label="Full Name" htmlFor="tf-name" required focusOnClick>
                        <TextBox id="tf-name" value={name} onChange={setName} placeholder="Jane Doe" />
                        <RequiredValidator value={name} text="Name is required" />
                      </FormField>
                      <FormField
                        textTemplate={<span>Work Email</span>}
                        htmlFor="tf-email"
                        required
                        focusOnClick
                      >
                        <TextBox
                          id="tf-email"
                          value={email}
                          onChange={setEmail}
                          placeholder="jane@example.com"
                        />
                        <RequiredValidator value={email} text="Email is required" />
                        <EmailValidator value={email} text="Enter a valid email" />
                      </FormField>
                    </Stack>
                  </Fieldset>
                  <Stack orientation="horizontal" gap={8}>
                    <Button type="submit" variant="filled" severity="primary">
                      Submit
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        const valid = formRef.current?.validate() ?? false;
                        log(`ref.validate() → ${valid ? "valid" : "invalid"}`);
                      }}
                    >
                      Validate via Ref
                    </Button>
                    <Button type="button" onClick={() => formRef.current?.reset()}>
                      Reset
                    </Button>
                  </Stack>
                </TemplateForm>

                <Card>
                  <Stack gap={6}>
                    <Text variant="overline" muted>
                      Event Console
                    </Text>
                    {events.length === 0 ? (
                      <Text variant="caption" muted>
                        Submit, validate, or reset the form to inspect events.
                      </Text>
                    ) : (
                      events.map((evt, idx) => (
                        <Text key={`${idx}-${evt}`} variant="body2">
                          {evt}
                        </Text>
                      ))
                    )}
                  </Stack>
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="form-action"
              title="Form Action (Native Submit)"
              description="When action is set, TemplateForm blocks invalid submits and lets the browser submit natively once all validators pass."
            >
              <TemplateForm
                action="/search"
                method="get"
                onValidSubmit={() => log(`Native submit allowed: q=${actionQuery}`)}
                onInvalidSubmit={({ errors }) =>
                  log(`Native submit blocked: ${errors.join(", ")}`)
                }
              >
                <FormField label="Search Query" htmlFor="tf-action-query" required focusOnClick>
                  <TextBox
                    id="tf-action-query"
                    name="q"
                    value={actionQuery}
                    onChange={setActionQuery}
                    placeholder="Enter search term…"
                  />
                  <RequiredValidator value={actionQuery} text="Query is required" />
                </FormField>
                <Stack orientation="horizontal" gap={8}>
                  <Button type="submit" variant="filled" severity="primary">
                    Submit to /search
                  </Button>
                </Stack>
              </TemplateForm>
            </DemoSection>

            <DemoSection
              id="fieldset-variants"
              title="Fieldset Variants"
              description="Use static legends, icons, collapsible sections, and summary templates for collapsed state."
            >
              <Stack gap={12}>
                <Fieldset legend="Billing Address" icon="home">
                  <Text variant="body2" muted>
                    Static grouped fields with a semantic HTML fieldset and legend.
                  </Text>
                </Fieldset>
                <Fieldset
                  legend="Advanced Options"
                  icon="settings"
                  collapsible
                  defaultCollapsed
                  summaryTemplate={<Label text="Using default timeout and retry settings" muted />}
                >
                  <Text variant="body2" muted>
                    Optional configuration fields revealed on expand.
                  </Text>
                </Fieldset>
              </Stack>
            </DemoSection>

            <DemoSection
              id="form-field-variants"
              title="FormField Variants, Affixes & Floating Label"
              description="Switch between outlined, filled, and flat styles, add start/end affixes, or show floating labels and helper/error states."
            >
              <Stack gap={12}>
                <FormField
                  label="Outlined with Start/End"
                  htmlFor="tf-outlined"
                  variant="outlined"
                  start={<Icon name="search" size={14} />}
                  end={
                    <Text variant="caption" muted>
                      ⌘K
                    </Text>
                  }
                  helperText="Press Enter to search"
                >
                  <TextBox id="tf-outlined" value="" onChange={() => {}} placeholder="Search…" />
                </FormField>
                <FormField label="Filled Variant" htmlFor="tf-filled" variant="filled">
                  <TextBox id="tf-filled" value="" onChange={() => {}} placeholder="Company name" />
                </FormField>
                <FormField
                  label="Flat Variant"
                  htmlFor="tf-flat"
                  variant="flat"
                  error="This field is required"
                >
                  <TextBox id="tf-flat" value="" onChange={() => {}} placeholder="API key" />
                </FormField>
                <FormField
                  label="Floating Label"
                  htmlFor="tf-floating"
                  allowFloatingLabel
                  hasValue={floatingVal.length > 0}
                >
                  <TextBox id="tf-floating" value={floatingVal} onChange={setFloatingVal} />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="labels"
              title="Label Styles"
              description="Use Label standalone with text, muted, or required indicators."
            >
              <Stack orientation="horizontal" gap={24} wrap>
                <Label text="Standard Label" />
                <Label text="Required Label" required />
                <Label text="Muted Label" muted />
              </Stack>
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
            { id: "validation-and-ref", label: "Validation & Ref" },
            { id: "form-action", label: "Form Action" },
            { id: "fieldset-variants", label: "Fieldset Variants" },
            { id: "form-field-variants", label: "FormField Variants" },
            { id: "labels", label: "Label Styles" },
          ]}
        />
      </aside>
    </div>
  );
}
