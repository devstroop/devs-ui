import { Accordion, Breadcrumb, Stack, Text } from "../../../src";

export function AccordionPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Accordion", icon: "unfold_more" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Accordion
        </Text>
      </Stack>
          <Accordion
        defaultExpandedIds={["a1"]}
        items={[
          { id: "a1", title: "DNS Reconciliation", content: "Cloudflare records tagged managed-by:devstroop-control." },
          { id: "a2", title: "ACME Provisioning", content: "Centralized cert issuance pushed via EdgeSnapshot." },
          { id: "a3", title: "Edge Failover", content: "Automatic traffic drain to nearest healthy PoP." },
        ]}
      />
    </Stack>
  );
}
