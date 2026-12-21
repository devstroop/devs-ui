import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  EmailValidator,
  FormField,
  LengthValidator,
  RequiredValidator,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TemplateFormPage({ onAction }: { onAction: (msg: string) => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "TemplateForm", icon: "assignment" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          TemplateForm
        </Text>
      </Stack>
      <Stack gap={16}>
        <DemoSection>
          <TemplateForm
            onValidSubmit={() => {
              setStatus("valid");
              onAction(`TemplateForm submitted (${name})`);
            }}
            onInvalidSubmit={() => {
              setStatus("invalid");
              onAction("TemplateForm blocked (invalid)");
            }}
          >
            {status === "valid" ? (
              <Alert severity="success">Form passed validation and submitted.</Alert>
            ) : status === "invalid" ? (
              <Alert severity="danger">Fix the highlighted validation errors below.</Alert>
            ) : null}

            <FormField label="Tunnel Name" required>
              <TextBox value={name} onChange={setName} placeholder="prod-api" />
              <RequiredValidator value={name} />
              <LengthValidator value={name} min={3} max={32} />
            </FormField>

            <FormField label="Operator Email" required>
              <TextBox value={email} onChange={setEmail} placeholder="ops@devstroop.com" />
              <RequiredValidator value={email} />
              <EmailValidator value={email} />
            </FormField>

            <div>
              <Button type="submit" variant="filled" severity="primary" icon="check">
                Submit
              </Button>
            </div>
          </TemplateForm>
        </DemoSection>
      </Stack>
    </Stack>
  );
}
