import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  CustomValidator,
  EmailValidator,
  FormField,
  RequiredValidator,
  Stack,
  Switch,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const EXISTING_EMAILS = ["admin@devstroop.io", "ops@devstroop.io"];

export function CustomValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);

  // Section 1: Stacked Required + Email + Custom uniqueness check
  const [email, setEmail] = useState("admin@devstroop.io");
  const [uniqueResult, setUniqueResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  // Section 2: HTTPS origin check
  const [url, setUrl] = useState("http://insecure.local");
  const [urlResult, setUrlResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "CustomValidator", icon: "code" },
          ]}
        />
        <Text as="h1" variant="h2">
          CustomValidator
        </Text>
      </Stack>

      <DemoSection
        title="Stacked Uniqueness Check"
        description={`Combine RequiredValidator, EmailValidator, and CustomValidator to reject already-taken emails (${EXISTING_EMAILS.join(", ")}).`}
        action={
          <Switch
            checked={popup}
            onChange={setPopup}
            label="Display validators as popup"
          />
        }
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ email });
            setUniqueResult({ type: "valid", payload });
            onAction(`CustomValidator (uniqueness) passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setUniqueResult({ type: "invalid", errors });
            onAction(`CustomValidator (uniqueness) failed (${errors.length} error(s))`);
          }}
        >
          {uniqueResult.type === "valid" ? (
            <Alert severity="success">Submitted: {uniqueResult.payload}</Alert>
          ) : uniqueResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {uniqueResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <FormField label="Account Email" required>
            <TextBox value={email} onChange={setEmail} placeholder="user@devstroop.io" />
            <RequiredValidator
              value={email}
              text="Email is required"
              popup={popup}
            />
            <EmailValidator
              value={email}
              text="Provide a valid email address"
              popup={popup}
            />
            <CustomValidator
              validate={() => !EXISTING_EMAILS.includes(email.trim().toLowerCase())}
              text="Email already exists"
              popup={popup}
            />
          </FormField>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Register
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>

      <DemoSection
        title="Custom Predicate (HTTPS Origin)"
        description="Run any synchronous validation predicate with optional custom error text."
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ url });
            setUrlResult({ type: "valid", payload });
            onAction(`CustomValidator (HTTPS) passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setUrlResult({ type: "invalid", errors });
            onAction(`CustomValidator (HTTPS) failed (${errors.length} error(s))`);
          }}
        >
          {urlResult.type === "valid" ? (
            <Alert severity="success">Submitted: {urlResult.payload}</Alert>
          ) : urlResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {urlResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <FormField label="Origin URL (must start with https://)">
            <TextBox value={url} onChange={setUrl} mono />
            <CustomValidator
              validate={() => url.startsWith("https://")}
              text="Origin URL must start with https://"
              popup={popup}
            />
          </FormField>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate Origin
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
