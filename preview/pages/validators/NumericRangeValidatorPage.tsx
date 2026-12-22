import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  DatePicker,
  FormField,
  Numeric,
  NumericRangeValidator,
  Row,
  Stack,
  Switch,
  TemplateForm,
  Text,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function NumericRangeValidatorPage({ onAction }: { onAction: (msg: string) => void }) {
  const [popup, setPopup] = useState(false);

  // Section 1: Port + nullable quantity with allowNull toggle
  const [port, setPort] = useState<number | null>(70000);
  const [quantity, setQuantity] = useState<number | null>(null);
  const [allowNull, setAllowNull] = useState(true);
  const [numResult, setNumResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  // Section 2: Date range + min-only
  const [releaseDate, setReleaseDate] = useState("2025-11-15");
  const [replicas, setReplicas] = useState<number | null>(0);
  const [rangeResult, setRangeResult] = useState<
    { type: "idle" } | { type: "valid"; payload: string } | { type: "invalid"; errors: string[] }
  >({ type: "idle" });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Validators", icon: "verified_user" },
            { label: "NumericRangeValidator", icon: "123" },
          ]}
        />
        <Text as="h1" variant="h2">
          NumericRangeValidator
        </Text>
      </Stack>

      <DemoSection
        title="Numeric Bounds & allowNull"
        description="Enforce inclusive min/max bounds and control whether empty nullable fields pass validation."
        action={
          <Stack orientation="horizontal" gap={12} align="center">
            <Switch
              checked={allowNull}
              onChange={setAllowNull}
              label="allowNull (Quantity)"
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
            const payload = JSON.stringify({ port, quantity, allowNull });
            setNumResult({ type: "valid", payload });
            onAction(`NumericRangeValidator passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setNumResult({ type: "invalid", errors });
            onAction(`NumericRangeValidator failed (${errors.length} error(s))`);
          }}
        >
          {numResult.type === "valid" ? (
            <Alert severity="success">Submitted: {numResult.payload}</Alert>
          ) : numResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {numResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="Port (1..65535)">
              <Numeric value={port} onChange={setPort} />
              <NumericRangeValidator
                value={port}
                min={1}
                max={65535}
                text="Port must be between 1 and 65535"
                popup={popup}
              />
            </FormField>

            <FormField label="Quantity (1..10, nullable)">
              <Numeric value={quantity} onChange={setQuantity} placeholder="Optional or 1..10" />
              <NumericRangeValidator
                value={quantity}
                min={1}
                max={10}
                allowNull={allowNull}
                text="Quantity must be between 1 and 10"
                popup={popup}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>

      <DemoSection
        title="Date Range & Min-Only Bounds"
        description="NumericRangeValidator also compares Date values and ISO date strings."
      >
        <TemplateForm
          onValidSubmit={() => {
            const payload = JSON.stringify({ releaseDate, replicas });
            setRangeResult({ type: "valid", payload });
            onAction(`Date/Min range passed: ${payload}`);
          }}
          onInvalidSubmit={({ errors }) => {
            setRangeResult({ type: "invalid", errors });
            onAction(`Date/Min range failed (${errors.length} error(s))`);
          }}
        >
          {rangeResult.type === "valid" ? (
            <Alert severity="success">Submitted: {rangeResult.payload}</Alert>
          ) : rangeResult.type === "invalid" ? (
            <Alert severity="danger">
              Validation failed: {rangeResult.errors.join(" · ")}
            </Alert>
          ) : null}

          <Row columns={2} gap={12}>
            <FormField label="Release Date (2026-01-01..2026-12-31)">
              <DatePicker value={releaseDate} onChange={setReleaseDate} />
              <NumericRangeValidator
                value={releaseDate}
                min="2026-01-01"
                max="2026-12-31"
                allowNull={false}
                text="Release date must be in 2026"
                popup={popup}
              />
            </FormField>

            <FormField label="Min Replicas (>= 1)">
              <Numeric value={replicas} onChange={setReplicas} />
              <NumericRangeValidator
                value={replicas}
                min={1}
                allowNull={false}
                text="At least 1 replica is required"
                popup={popup}
              />
            </FormField>
          </Row>

          <div>
            <Button type="submit" variant="filled" severity="primary">
              Validate Range
            </Button>
          </div>
        </TemplateForm>
      </DemoSection>
    </Stack>
  );
}
