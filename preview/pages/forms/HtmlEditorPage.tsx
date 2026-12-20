import { useState } from "react";
import { Breadcrumb, HtmlEditor, Stack, Text } from "../../../src";

export function HtmlEditorPage() {
  const [html, setHtml] = useState("<p>Release <b>v0.4.2</b> notes.</p>");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "HtmlEditor", icon: "code" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          HtmlEditor
        </Text>
      </Stack>
          <HtmlEditor value={html} onChange={setHtml} />
    </Stack>
  );
}
