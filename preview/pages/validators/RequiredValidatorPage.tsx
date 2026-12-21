import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  DropDown,
  FormField,
  RequiredValidator,
  Row,
  Stack,
  Switch,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const REGION_OPTIONS = [
  { value: 0, label: "Select a region…" },
  { value: 1, label: "us-east-1 (N. Virginia)" },
  { value: 2, label: "eu-central-1 (Frankfurt)" },
  { value: 3, label: "ap-south-1 (Mumbai)" },
];

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "operator", label: "Operator" },
  { value: "viewer", label: "Viewer" },
];

export function RequiredValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);

  // Section 1: Basic multi-field form
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [basicResult, setBasicResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  // Section 2: DropDown validation (defaultValue sentinel + multi-select)
  const [regionId, setRegionId] = useState<number | null>(0);
  const [roles, setRoles] = useState<string[]>([]);
  const [dropdownResult, setDropdownResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "RequiredValidator", icon: "priority_high" },
          ]}
        />
        <Text as="h1" variant="h2">
          RequiredValidator
        </Text>
      </Stack>

      <DemoSection
        title="Basic Usage"
        description="Validate required text inputs and toggle floating popup callouts."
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
            const payload = JSON.stringify({ firstName, lastName });
            setBasicResult({ type: "valid", payload });
            onAction(`RequiredValidator passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setBasicResult({ type: "invalid", errors });
            onAction(`RequiredValidator failed (${errors.length} error(s))`);
          }}
        >
          {basicResult.type === "valid" ? (
            <Alert severity="success">Submitted: {basicResult.payload}</Alert>
          ) : basicResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {basicResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="First Name" required>
              <TextBox value={firstName} onChange={setFirstName} placeholder="Ada" />
              <RequiredValidator
                value={firstName}
                text="First name is required"
                popup={popup}
              />
            </FormField>

            <FormField label="Last Name" required>
              <TextBox value={lastName} onChange={setLastName} placeholder="Lovelace" />
              <RequiredValidator
                value={lastName}
                text="Last name is required"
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
        title="Validate DropDown"
        description="Use defaultValue={0} to reject an unselected sentinel option and validate non-empty multi-select arrays."
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ regionId, roles });
            setDropdownResult({ type: "valid", payload });
            onAction(`DropDown validation passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setDropdownResult({ type: "invalid", errors });
            onAction(`DropDown validation failed (${errors.length} error(s))`);
          }}
        >
          {dropdownResult.type === "valid" ? (
            <Alert severity="success">Submitted: {dropdownResult.payload}</Alert>
          ) : dropdownResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {dropdownResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="Region (defaultValue = 0)" required>
              <DropDown
                options={REGION_OPTIONS}
                value={regionId}
                onChange={(v) => setRegionId(v ?? 0)}
              />
              <RequiredValidator
                value={regionId}
                defaultValue={0}
                text="Please select a deployment region"
                popup={popup}
              />
            </FormField>

            <FormField label="Assigned Roles (multi-select)" required>
              <DropDown
                multiple
                options={ROLE_OPTIONS}
                values={roles}
                onValuesChange={setRoles}
                placeholder="Choose one or more roles…"
              />
              <RequiredValidator
                value={roles}
                text="Select at least one role"
                popup={popup}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate DropDowns
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
