import { Breadcrumb, FileUpload, Stack, Text } from "../../../src";

export function FileUploadPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "FileUpload", icon: "cloud_upload" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          FileUpload
        </Text>
      </Stack>
          <FileUpload onUpload={(files) => onAction(`Uploaded ${files.length} file(s)`)} />
    </Stack>
  );
}
