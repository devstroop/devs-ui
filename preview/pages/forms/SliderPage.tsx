import { useState } from "react";
import { Breadcrumb, FormField, Slider, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SliderPage() {
  const [slider, setSlider] = useState(60);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Slider", icon: "sliders" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Slider
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Traffic Weight">
          <Slider value={slider} onChange={setSlider} showValue />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
