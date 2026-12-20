import { useState } from "react";
import { Breadcrumb, FormField, Numeric, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function NumericPage() {
  const [port, setPort] = useState<number | null>(443);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Numeric", icon: "123" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Numeric
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Listen Port">
          <Numeric value={port} min={1} max={65535} onChange={setPort} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
