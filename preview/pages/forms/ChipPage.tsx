import { useState } from "react";
import { Breadcrumb, Chip, ChipList, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ChipPage() {
  const [chips, setChips] = useState<string[]>(["prod", "tls"]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Chip", icon: "label" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Chip
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={8} align="center" wrap>
          <Chip label="Standalone Chip" selected />
          <ChipList
            selectedValues={chips}
            onSelectChange={setChips}
            items={[
              { value: "prod", label: "prod" },
              { value: "tls", label: "tls" },
              { value: "canary", label: "canary" },
            ]}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
