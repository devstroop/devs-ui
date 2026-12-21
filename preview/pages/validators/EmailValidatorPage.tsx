import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  EmailValidator,
  FormField,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function EmailValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [email, setEmail] = useState("invalid-email");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "EmailValidator", icon: "mail" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          EmailValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("EmailValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("EmailValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Valid email address.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Enter a valid email address.</Alert>
          ) : null}

          <FormField label="Operator Email">
            <TextBox value={email} onChange={setEmail} />
            <EmailValidator value={email} />
          </FormField>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
