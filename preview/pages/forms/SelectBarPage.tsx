import { useState } from "react";
import { Breadcrumb, SelectBar, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SelectBarPage() {
  const [bar, setBar] = useState<string | string[]>("day");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "SelectBar", icon: "view_week" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          SelectBar
        </Text>
      </Stack>
      <DemoSection>
        <SelectBar
          value={bar}
          onChange={setBar}
          options={[
            { value: "hour", label: "1H" },
            { value: "day", label: "24H" },
            { value: "week", label: "7D" },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
