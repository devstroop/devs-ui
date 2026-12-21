import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  FormField,
  LengthValidator,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function LengthValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [name, setName] = useState("ab");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "LengthValidator", icon: "straighten" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          LengthValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("LengthValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("LengthValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Length is between 3 and 32 characters.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Value length is out of bounds.</Alert>
          ) : null}

          <FormField label="Tunnel Name (3..32 characters)">
            <TextBox value={name} onChange={setName} placeholder="prod-api" />
            <LengthValidator value={name} min={3} max={32} />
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
