import { useState } from "react";
import { Breadcrumb, FormField, Mask, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function MaskPage() {
  const [masked, setMasked] = useState("ot-4430");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Mask", icon: "pin" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Mask
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Code Mask (aa-9999)">
          <Mask mask="aa-9999" value={masked} onChange={setMasked} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
