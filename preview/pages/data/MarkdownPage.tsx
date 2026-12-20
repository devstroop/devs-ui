import { Breadcrumb, Markdown, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function MarkdownPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Data", icon: "table_chart" },
              { label: "Markdown", icon: "article" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Markdown
        </Text>
      </Stack>
      <DemoSection>
        <Markdown
          content={`### Edge Sync Notes\n- **Protocol**: \`/_edge/v1/sync\`\n- Automatic *409 conflict* recovery via refresh sync.\n> All TLS bundles are distributed atomically.`}
        />
      </DemoSection>
    </Stack>
  );
}
