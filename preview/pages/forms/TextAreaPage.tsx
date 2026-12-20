import { useState } from "react";
import { Breadcrumb, FormField, Stack, Text, TextArea } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TextAreaPage() {
  const [notes, setNotes] = useState("Primary ingress tunnel for ap-south.");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "TextArea", icon: "notes" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          TextArea
        </Text>
      </Stack>
      <DemoSection>
        <FormField label="Description">
          <TextArea value={notes} onChange={setNotes} rows={4} />
        </FormField>
      </DemoSection>
    </Stack>
  );
}
