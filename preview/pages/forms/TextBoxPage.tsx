import { useState } from "react";
import {
  Breadcrumb,
  Fieldset,
  FormField,
  Row,
  Stack,
  Text,
  TextBox,
} from "../../../src";

export function TextBoxPage() {
  const [host, setHost] = useState("edge-alpha.devstroop.internal");
  const [endpoint, setEndpoint] = useState("10.0.0.1:443");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "TextBox", icon: "edit" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          TextBox
        </Text>
      </Stack>
      <Fieldset legend="TextBox, FormField & Fieldset" collapsible>
        <Row minColumnWidth={220} gap={12}>
          <FormField label="Hostname" required>
            <TextBox value={host} onChange={setHost} />
          </FormField>
          <FormField label="Endpoint (mono)">
            <TextBox value={endpoint} onChange={setEndpoint} mono />
          </FormField>
        </Row>
      </Fieldset>
    </Stack>
  );
}
