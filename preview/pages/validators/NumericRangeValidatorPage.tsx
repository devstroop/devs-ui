import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  FormField,
  Numeric,
  NumericRangeValidator,
  Stack,
  TemplateForm,
  Text,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function NumericRangeValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [port, setPort] = useState<number | null>(70000);
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "NumericRangeValidator", icon: "123" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          NumericRangeValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("NumericRangeValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("NumericRangeValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Port is within 1..65535.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Port must be between 1 and 65535.</Alert>
          ) : null}

          <FormField label="Port (1..65535)">
            <Numeric value={port} onChange={setPort} />
            <NumericRangeValidator value={port} min={1} max={65535} />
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
