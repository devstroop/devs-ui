import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  EmailValidator,
  FormField,
  RequiredValidator,
  Row,
  Stack,
  Switch,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function EmailValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);
  const [email, setEmail] = useState("");
  const [backupEmail, setBackupEmail] = useState("");
  const [result, setResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "EmailValidator", icon: "mail" },
          ]}
        />
        <Text as="h1" variant="h2">
          EmailValidator
        </Text>
      </Stack>

      <DemoSection
        title="Stacked Required + Email Validation"
        description="EmailValidator treats empty values as valid on its own; stack it with RequiredValidator for mandatory email fields."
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
            const payload = JSON.stringify({ email, backupEmail });
            setResult({ type: "valid", payload });
            onAction(`EmailValidator passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setResult({ type: "invalid", errors });
            onAction(`EmailValidator failed (${errors.length} error(s))`);
          }}
        >
          {result.type === "valid" ? (
            <Alert severity="success">Submitted: {result.payload}</Alert>
          ) : result.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {result.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="Primary Email (required + email)" required>
              <TextBox value={email} onChange={setEmail} placeholder="ops@devstroop.io" />
              <RequiredValidator
                value={email}
                text="Primary email is required"
                popup={popup}
              />
              <EmailValidator
                value={email}
                text="Provide a valid email address"
                popup={popup}
              />
            </FormField>

            <FormField label="Backup Email (optional, validated if filled)">
              <TextBox value={backupEmail} onChange={setBackupEmail} placeholder="optional" />
              <EmailValidator
                value={backupEmail}
                text="Backup email must be a valid email address"
                popup={popup}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Submit
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
