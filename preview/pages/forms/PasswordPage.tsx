import { useState } from "react";
import { Breadcrumb, FormField, Password, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function PasswordPage() {
  const [secret, setSecret] = useState("tok_live_9182");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Password", icon: "password" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Password
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="API Token">
          <Password value={secret} onChange={setSecret} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
