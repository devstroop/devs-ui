import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  DataAnnotationValidator,
  DropDown,
  FormField,
  Password,
  Row,
  Stack,
  Switch,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SEPARATOR_OPTIONS = [
  { value: " and ", label: '" and " (default)' },
  { value: "; ", label: '"; "' },
  { value: " · ", label: '" · "' },
];

export function DataAnnotationValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);
  const [separator, setSeparator] = useState(" and ");

  const [username, setUsername] = useState("a!");
  const [email, setEmail] = useState("bad");
  const [phone, setPhone] = useState("123");
  const [password, setPassword] = useState("123");
  const [confirmPassword, setConfirmPassword] = useState("456");
  const [result, setResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "DataAnnotationValidator", icon: "rule" },
          ]}
        />
        <Text as="h1" variant="h2">
          DataAnnotationValidator
        </Text>
      </Stack>

      <DemoSection
        title="Multi-Field Model with Multi-Rule Evaluation"
        description="Evaluates every failing rule on a field, combines per-rule messages using messageSeparator, and supports url, phone, compareTo, and custom rules."
        action={
          <Stack orientation="horizontal" gap={12} align="center">
            <DropDown
              options={SEPARATOR_OPTIONS}
              value={separator}
              onChange={(v) => {
                if (v) setSeparator(v);
              }}
              aria-label="Message separator"
            />
            <Switch
              checked={popup}
              onChange={setPopup}
              label="Display validators as popup"
            />
          </Stack>
        }
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ username, email, phone });
            setResult({ type: "valid", payload });
            onAction(`DataAnnotationValidator passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setResult({ type: "invalid", errors });
            onAction(`DataAnnotationValidator failed (${errors.length} error(s))`);
          }}
        >
          {result.type === "valid" ? (
            <Alert severity="success">Submitted: {result.payload}</Alert>
          ) : result.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {result.errors.join(" | ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="Username (required, 3..16 chars, alphanumeric)" required>
              <TextBox value={username} onChange={setUsername} mono />
              <DataAnnotationValidator
                value={username}
                messageSeparator={separator}
                popup={popup}
                rules={{
                  required: true,
                  requiredMessage: "Username is required",
                  minLength: 3,
                  minLengthMessage: "At least 3 characters",
                  maxLength: 16,
                  maxLengthMessage: "At most 16 characters",
                  pattern: /^[a-zA-Z0-9_-]+$/,
                  patternMessage: "Only letters, digits, _ and - allowed",
                }}
              />
            </FormField>

            <FormField label="Email (required, minLength 6, email)" required>
              <TextBox value={email} onChange={setEmail} />
              <DataAnnotationValidator
                value={email}
                messageSeparator={separator}
                popup={popup}
                rules={{
                  required: true,
                  minLength: 6,
                  minLengthMessage: "Email too short (min 6)",
                  email: true,
                  emailMessage: "Must be a valid email",
                }}
              />
            </FormField>
          </Row>

          <FormField label="Phone (optional phone number)">
            <TextBox value={phone} onChange={setPhone} mono placeholder="+1 (555) 123-4567" />
            <DataAnnotationValidator
              value={phone}
              messageSeparator={separator}
              popup={popup}
              rules={{
                phone: true,
                phoneMessage: "Enter a valid phone number",
              }}
            />
          </FormField>

          <Row columns={2} gap={12}>
            <FormField label="Password (required, min 6, must include a digit)" required>
              <Password value={password} onChange={setPassword} />
              <DataAnnotationValidator
                value={password}
                messageSeparator={separator}
                popup={popup}
                rules={{
                  required: true,
                  minLength: 6,
                  minLengthMessage: "Password must be at least 6 characters",
                  custom: (val) =>
                    typeof val === "string" && /\d/.test(val)
                      ? true
                      : "Password must include at least one digit",
                }}
              />
            </FormField>

            <FormField label="Confirm Password (required, compareTo Password)" required>
              <Password value={confirmPassword} onChange={setConfirmPassword} />
              <DataAnnotationValidator
                value={confirmPassword}
                messageSeparator={separator}
                popup={popup}
                rules={{
                  required: true,
                  compareTo: password,
                  compareToMessage: "Passwords must match",
                }}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Submit Model
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
