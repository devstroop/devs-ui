import { useState } from "react";
import { Breadcrumb, FormField, SecurityCode, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SecurityCodePage() {
  const [otp, setOtp] = useState("4829");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "SecurityCode", icon: "key" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          SecurityCode
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="One-Time Passcode">
          <SecurityCode value={otp} onChange={setOtp} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
