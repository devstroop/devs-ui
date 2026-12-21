import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  CompareValidator,
  FormField,
  Password,
  Row,
  Stack,
  TemplateForm,
  Text,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function CompareValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [password, setPassword] = useState("secret123");
  const [confirm, setConfirm] = useState("secret12");
  const [status, setStatus] = useState<"idle" | "valid" | "invalid">("idle");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Validators", icon: "verified_user" },
              { label: "CompareValidator", icon: "compare_arrows" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          CompareValidator
        </Text>
      </Stack>
      <DemoSection>
        <TemplateForm
          onValidSubmit={() => {
            setStatus("valid");
            onAction("CompareValidator passed");
          }}
          onInvalidSubmit={() => {
            setStatus("invalid");
            onAction("CompareValidator failed");
          }}
        >
          {status === "valid" ? (
            <Alert severity="success">Passwords match.</Alert>
          ) : status === "invalid" ? (
            <Alert severity="danger">Passwords do not match.</Alert>
          ) : null}

          <FormField label="Password &amp; Confirmation">
            <Row columns={2} gap={8}>
              <Password value={password} onChange={setPassword} />
              <Password value={confirm} onChange={setConfirm} />
            </Row>
            <CompareValidator value={confirm} compareTo={password} text="Passwords must match" />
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
