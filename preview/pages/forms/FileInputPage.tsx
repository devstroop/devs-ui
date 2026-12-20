import { useState } from "react";
import { Breadcrumb, FileInput, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function FileInputPage() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "FileInput", icon: "attach_file" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          FileInput
        </Text>
      </Stack>
      <DemoSection>
        <FileInput value={file} onChange={setFile} />
      </DemoSection>
    </Stack>
  );
}
