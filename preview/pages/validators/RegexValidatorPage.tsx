import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  DropDown,
  FormField,
  RegexValidator,
  RequiredValidator,
  Stack,
  Switch,
  TemplateForm,
  Text,
  TextBox,
  type ValidatorPopupPosition,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const POPUP_POSITIONS: Array<{ value: ValidatorPopupPosition; label: string }> = [
  { value: "bottom", label: "bottom" },
  { value: "top", label: "top" },
  { value: "left", label: "left" },
  { value: "right", label: "right" },
];

export function RegexValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);
  const [popupPosition, setPopupPosition] = useState<ValidatorPopupPosition>("bottom");

  // Section 1: Stacked RequiredValidator + RegexValidator with fullMatch
  const [zip, setZip] = useState("123456");
  const [zipResult, setZipResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  // Section 2: Route slug pattern
  const [slug, setSlug] = useState("Bad Slug!");
  const [slugResult, setSlugResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "RegexValidator", icon: "regular_expression" },
          ]}
        />
        <Text as="h1" variant="h2">
          RegexValidator
        </Text>
      </Stack>

      <DemoSection
        title="Full-Match Pattern & Popup Placement"
        description="Stack RequiredValidator + RegexValidator with fullMatch={true} so \\d{5} rejects 6-digit inputs, and test all 4 popupPosition placements."
        action={
          <Stack orientation="horizontal" gap={12} align="center">
            <Switch
              checked={popup}
              onChange={setPopup}
              label="Display validators as popup"
            />
            <DropDown
              options={POPUP_POSITIONS}
              value={popupPosition}
              onChange={(v) => {
                if (v) setPopupPosition(v);
              }}
              aria-label="Popup position"
            />
          </Stack>
        }
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ zip });
            setZipResult({ type: "valid", payload });
            onAction(`RegexValidator (ZIP) passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setZipResult({ type: "invalid", errors });
            onAction(`RegexValidator (ZIP) failed (${errors.length} error(s))`);
          }}
        >
          {zipResult.type === "valid" ? (
            <Alert severity="success">Submitted: {zipResult.payload}</Alert>
          ) : zipResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {zipResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <FormField label="ZIP Code (5 digits, fullMatch)" required>
            <TextBox value={zip} onChange={setZip} mono placeholder="94107" />
            <RequiredValidator
              value={zip}
              text="ZIP code is required"
              popup={popup}
              popupPosition={popupPosition}
            />
            <RegexValidator
              value={zip}
              pattern="\d{5}"
              fullMatch
              text="ZIP code must be exactly 5 digits"
              popup={popup}
              popupPosition={popupPosition}
            />
          </FormField>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Submit
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>

      <DemoSection
        title="Route Slug Pattern"
        description="Validate against a RegExp literal (empty values pass unless paired with RequiredValidator)."
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ slug });
            setSlugResult({ type: "valid", payload });
            onAction(`RegexValidator (slug) passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setSlugResult({ type: "invalid", errors });
            onAction(`RegexValidator (slug) failed (${errors.length} error(s))`);
          }}
        >
          {slugResult.type === "valid" ? (
            <Alert severity="success">Submitted: {slugResult.payload}</Alert>
          ) : slugResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {slugResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <FormField label="Route Slug (lowercase letters, digits, hyphens)">
            <TextBox value={slug} onChange={setSlug} mono />
            <RegexValidator
              value={slug}
              pattern={/^[a-z0-9-]+$/}
              text="Use only lowercase letters, digits, and hyphens"
              popup={popup}
              popupPosition={popupPosition}
            />
          </FormField>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate Slug
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
