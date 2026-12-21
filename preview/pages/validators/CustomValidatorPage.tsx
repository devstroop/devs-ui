import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  CustomValidator,
  FormField,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function CustomValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [url, setUrl] = useState("http://insecure.local");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "CustomValidator", icon: "code" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          CustomValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("CustomValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("CustomValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Origin URL uses HTTPS.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Origin URL failed custom HTTPS check.</Alert>
          ) : null}

          <FormField label="Origin URL (must start with https://)">
            <TextBox value={url} onChange={setUrl} mono />
            <CustomValidator
              validate={() => url.startsWith("https://")}
              text="Origin URL must start with https://"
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
