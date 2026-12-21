import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  CompareValidator,
  DropDown,
  FormField,
  Numeric,
  Password,
  RequiredValidator,
  Row,
  Stack,
  Switch,
  TemplateForm,
  Text,
  type CompareOperator,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const OPERATOR_OPTIONS: Array<{ value: CompareOperator; label: string }> = [
  { value: "equal", label: "equal (==)" },
  { value: "notEqual", label: "notEqual (!=)" },
  { value: "greaterThan", label: "greaterThan (>)" },
  { value: "greaterThanOrEqual", label: "greaterThanOrEqual (>=)" },
  { value: "lessThan", label: "lessThan (<)" },
  { value: "lessThanOrEqual", label: "lessThanOrEqual (<=)" },
];

export function CompareValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);

  // Section 1: Basic Usage & Conditional Validation
  const [password, setPassword] = useState("secret123");
  const [confirm, setConfirm] = useState("");
  const [pwResult, setPwResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  // Section 2: Interactive Comparison Operator
  const [operator, setOperator] = useState<CompareOperator>("greaterThan");
  const [targetValue, setTargetValue] = useState<number | null>(10);
  const [inputValue, setInputValue] = useState<number | null>(5);
  const [opResult, setOpResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "CompareValidator", icon: "compare_arrows" },
          ]}
        />
        <Text as="h1" variant="h2">
          CompareValidator
        </Text>
      </Stack>

      <DemoSection
        title="Basic Usage & Conditional Validation"
        description="CompareValidator is gated with visible={confirm.length > 0} so only RequiredValidator fires when confirmation is empty."
        action={
          <Switch
            checked={popup}
            onChange={setPopup}
            label="Display validators as popup"
          />
        }
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ passwordLength: password.length, matched: true });
            setPwResult({ type: "valid", payload });
            onAction(`CompareValidator passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setPwResult({ type: "invalid", errors });
            onAction(`CompareValidator failed (${errors.length} error(s))`);
          }}
        >
          {pwResult.type === "valid" ? (
            <Alert severity="success">Submitted: {pwResult.payload}</Alert>
          ) : pwResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {pwResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="Password" required>
              <Password value={password} onChange={setPassword} />
              <RequiredValidator
                value={password}
                text="Enter a password"
                popup={popup}
              />
            </FormField>

            <FormField label="Repeat Password" required>
              <Password value={confirm} onChange={setConfirm} />
              <RequiredValidator
                value={confirm}
                text="Repeat your password"
                popup={popup}
              />
              <CompareValidator
                visible={confirm.length > 0}
                value={confirm}
                compareTo={password}
                text="Passwords must be the same"
                popup={popup}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Submit
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>

      <DemoSection
        title="Comparison Operator Playground"
        description="Switch between all 6 CompareOperator values to compare two numeric fields."
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ inputValue, operator, targetValue });
            setOpResult({ type: "valid", payload });
            onAction(`Operator comparison passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setOpResult({ type: "invalid", errors });
            onAction(`Operator comparison failed (${errors.length} error(s))`);
          }}
        >
          {opResult.type === "valid" ? (
            <Alert severity="success">Submitted: {opResult.payload}</Alert>
          ) : opResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {opResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={3} columnsXS={1} gap={12}>
            <FormField label="Operator">
              <DropDown
                options={OPERATOR_OPTIONS}
                value={operator}
                onChange={(v) => {
                  if (v) setOperator(v);
                }}
              />
            </FormField>

            <FormField label="Target Value (compareTo)">
              <Numeric value={targetValue} onChange={setTargetValue} />
            </FormField>

            <FormField label="Input Value">
              <Numeric value={inputValue} onChange={setInputValue} />
              <CompareValidator
                value={inputValue ?? Number.NaN}
                compareTo={targetValue ?? Number.NaN}
                operator={operator}
                text={`Value must satisfy ${operator} ${targetValue ?? "—"}`}
                popup={popup}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate Comparison
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
