import { useState } from "react";
import { Breadcrumb, FormField, Stack, Text, TimeSpanPicker } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TimeSpanPickerPage() {
  const [span, setSpan] = useState({ hours: 1, minutes: 30, seconds: 0 });

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "TimeSpanPicker", icon: "schedule" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          TimeSpanPicker
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Maintenance Window">
          <TimeSpanPicker value={span} onChange={setSpan} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
