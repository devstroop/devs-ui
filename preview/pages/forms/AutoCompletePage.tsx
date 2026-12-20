import { useState } from "react";
import { AutoComplete, Breadcrumb, FormField, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function AutoCompletePage() {
  const [auto, setAuto] = useState("ap-south");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "AutoComplete", icon: "search" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          AutoComplete
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Region">
          <AutoComplete
            options={["ap-south", "ap-northeast", "eu-west", "us-east", "us-west"]}
            value={auto}
            onChange={setAuto}
          />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
