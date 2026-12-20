import { useState } from "react";
import { Breadcrumb, ColorPicker, FormField, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ColorPickerPage() {
  const [color, setColor] = useState("#0051c3");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "ColorPicker", icon: "palette" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ColorPicker
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Accent Color">
          <ColorPicker value={color} onChange={setColor} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
