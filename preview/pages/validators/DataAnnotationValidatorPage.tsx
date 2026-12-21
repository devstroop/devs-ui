import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  DataAnnotationValidator,
  FormField,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DataAnnotationValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [endpoint, setEndpoint] = useState("https://");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "DataAnnotationValidator", icon: "rule" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DataAnnotationValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("DataAnnotationValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("DataAnnotationValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">All data annotation rules passed.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Value violates annotation rules.</Alert>
          ) : null}

          <FormField label="Control Endpoint (required, minLength 10)" required>
            <TextBox value={endpoint} onChange={setEndpoint} mono />
            <DataAnnotationValidator
              value={endpoint}
              rules={{ required: true, minLength: 10 }}
            />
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
