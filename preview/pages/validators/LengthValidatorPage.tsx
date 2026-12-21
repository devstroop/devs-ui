import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  FormField,
  LengthValidator,
  Stack,
  Switch,
  TemplateForm,
  Text,
  TextBox,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function LengthValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);

  // Section 1: Separate min and max validators with distinct messages
  const [name, setName] = useState("ab");
  const [splitResult, setSplitResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  // Section 2: allowEmpty toggle
  const [bio, setBio] = useState("");
  const [allowEmpty, setAllowEmpty] = useState(false);
  const [emptyResult, setEmptyResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "LengthValidator", icon: "straighten" },
          ]}
        />
        <Text as="h1" variant="h2">
          LengthValidator
        </Text>
      </Stack>

      <DemoSection
        title="Separate Min & Max Messages"
        description="Attach independent min and max LengthValidators to the same input to display targeted feedback."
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
            const payload = JSON.stringify({ name });
            setSplitResult({ type: "valid", payload });
            onAction(`LengthValidator passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setSplitResult({ type: "invalid", errors });
            onAction(`LengthValidator failed (${errors.length} error(s))`);
          }}
        >
          {splitResult.type === "valid" ? (
            <Alert severity="success">Submitted: {splitResult.payload}</Alert>
          ) : splitResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {splitResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <FormField label="Tunnel Name (3..12 characters)">
            <TextBox value={name} onChange={setName} placeholder="prod-api" />
            <LengthValidator
              value={name}
              min={3}
              text="Tunnel name must be at least 3 characters"
              popup={popup}
            />
            <LengthValidator
              value={name}
              max={12}
              text="Tunnel name cannot exceed 12 characters"
              popup={popup}
            />
          </FormField>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Submit
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>

      <DemoSection
        title="allowEmpty Behavior"
        description="By default allowEmpty={true} skips validation when empty; disable it to enforce min length on blank values."
        action={
          <Switch
            checked={allowEmpty}
            onChange={setAllowEmpty}
            label="allowEmpty"
          />
        }
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ bio, allowEmpty });
            setEmptyResult({ type: "valid", payload });
            onAction(`LengthValidator (allowEmpty=${allowEmpty}) passed`);
          }}
          onInvalidSubmit={({ errors }) => {
            setEmptyResult({ type: "invalid", errors });
            onAction(`LengthValidator (allowEmpty=${allowEmpty}) failed`);
          }}
        >
          {emptyResult.type === "valid" ? (
            <Alert severity="success">Submitted: {emptyResult.payload}</Alert>
          ) : emptyResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {emptyResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <FormField label="Description (min 5 characters)">
            <TextBox value={bio} onChange={setBio} placeholder="Leave empty or type < 5 chars" />
            <LengthValidator
              value={bio}
              min={5}
              allowEmpty={allowEmpty}
              text="Enter at least 5 characters"
              popup={popup}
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
