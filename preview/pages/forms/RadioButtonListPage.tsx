import { useState } from "react";
import { Breadcrumb, RadioButtonList, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function RadioButtonListPage() {
  const [radio, setRadio] = useState<string | null>("http2");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "RadioButtonList", icon: "radio_button_checked" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          RadioButtonList
        </Text>
      </Stack>
      <DemoSection>
        <RadioButtonList
          orientation="horizontal"
          value={radio}
          onChange={setRadio}
          options={[
            { value: "http1", label: "HTTP/1.1" },
            { value: "http2", label: "HTTP/2" },
            { value: "http3", label: "HTTP/3" },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
