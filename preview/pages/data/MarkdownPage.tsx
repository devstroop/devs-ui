import { Breadcrumb, Markdown, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_MD = `## Edge Sync Release Notes

Automatic *409 conflict* recovery via refresh sync, replacing ~~legacy polling~~ with **atomic snapshots**.

---

### Checklist
- [x] Token audit with zero violations
- [x] Multi-level Pivot drill-down
- [ ] Publish v1.8 changelog

### Nested Details
- Control plane
  - \`/_edge/v1/sync\` endpoint
  - Atomic TLS bundle distribution
- Edge nodes
  - Zero-downtime hot reload

| Component | Status | Notes |
| :--- | :---: | ---: |
| DataGrid | Ready | Frozen & banded columns |
| Gantt | Ready | Dependencies & critical path |
| Spreadsheet | Ready | Multi-sheet & formulas |

> All TLS bundles are distributed atomically across regions.

\`\`\`ts
export const sync = () => fetch("/_edge/v1/sync");
\`\`\`
`;

export function MarkdownPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "Markdown", icon: "article" },
          ]}
        />
        <Text as="h1" variant="h2">
          Markdown
        </Text>
      </Stack>

      <DemoSection title="GFM Markdown with Auto-Linked Headings, Task Lists, Strikethrough & Tables">
        <Markdown content={SAMPLE_MD} autoLinkHeadings />
      </DemoSection>
    </Stack>
  );
}
