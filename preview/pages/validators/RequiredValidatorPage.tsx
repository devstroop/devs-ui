import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  FormField,
  RequiredValidator,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function RequiredValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "RequiredValidator", icon: "priority_high" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          RequiredValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("RequiredValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("RequiredValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Required field is populated.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Required field cannot be empty.</Alert>
          ) : null}

          <FormField label="Tenant Name" required>
            <TextBox value={name} onChange={setName} placeholder="acme-prod" />
            <RequiredValidator value={name} text="Tenant name is required" />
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
