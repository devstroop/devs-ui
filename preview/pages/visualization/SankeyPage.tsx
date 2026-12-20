import { Breadcrumb, Sankey, Stack, Text, type SankeyLink, type SankeyNode } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const NODES: SankeyNode[] = [
  { id: "organic", label: "Organic Search" },
  { id: "direct", label: "Direct" },
  { id: "referral", label: "Referral" },
  { id: "docs", label: "Docs" },
  { id: "catalog", label: "Catalog" },
  { id: "install", label: "npm Install" },
  { id: "bounce", label: "Exit" },
];

const LINKS: SankeyLink[] = [
  { source: "organic", target: "docs", value: 45 },
  { source: "organic", target: "catalog", value: 25 },
  { source: "direct", target: "catalog", value: 35 },
  { source: "referral", target: "docs", value: 20 },
  { source: "docs", target: "install", value: 50 },
  { source: "docs", target: "bounce", value: 15 },
  { source: "catalog", target: "install", value: 42 },
  { source: "catalog", target: "bounce", value: 18 },
];

export function SankeyPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Sankey", icon: "schema" },
          ]}
        />
        <Text as="h1" variant="h2">
          Sankey
        </Text>
      </Stack>

      <DemoSection title="Multi-Stage Flow Diagram">
        <Sankey nodes={NODES} links={LINKS} />
      </DemoSection>
    </Stack>
  );
}
