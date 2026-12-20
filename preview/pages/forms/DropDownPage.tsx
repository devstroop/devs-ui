import { useState } from "react";
import { Breadcrumb, DropDown, FormField, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DropDownPage() {
  const [region, setRegion] = useState<string | null>("ap-south");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "DropDown", icon: "arrow_drop_down" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          DropDown
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Target Region">
          <DropDown
            searchable
            clearable
            options={[
              { value: "ap-south", label: "ap-south" },
              { value: "eu-west", label: "eu-west" },
              { value: "us-east", label: "us-east" },
            ]}
            value={region}
            onChange={setRegion}
          />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
