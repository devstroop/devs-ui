import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  FormField,
  RegexValidator,
  Stack,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function RegexValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [slug, setSlug] = useState("Bad Slug!");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "RegexValidator", icon: "regular_expression" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          RegexValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("RegexValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("RegexValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Slug matches ^[a-z0-9-]+$.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Slug does not match the required pattern.</Alert>
          ) : null}

          <FormField label="Route Slug (lowercase letters, digits, hyphens)">
            <TextBox value={slug} onChange={setSlug} mono />
            <RegexValidator
              value={slug}
              pattern={/^[a-z0-9-]+$/}
              text="Use only lowercase letters, digits, and hyphens"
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
