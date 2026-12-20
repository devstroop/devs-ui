import { useState } from "react";
import { Breadcrumb, MarkdownEditor, Stack, Text } from "../../../src";

export function MarkdownEditorPage() {
  const [md, setMd] = useState("## Rollout\n- Push **EdgeSnapshot** to all PoPs");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "MarkdownEditor", icon: "edit_note" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          MarkdownEditor
        </Text>
      </Stack>
          <MarkdownEditor value={md} onChange={setMd} />
    </Stack>
  );
}
