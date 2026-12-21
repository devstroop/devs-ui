import { useRef, useState } from "react";
import {
  Accordion,
  Breadcrumb,
  Button,
  Stack,
  Text,
  type AccordionRef,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function AccordionPage({ onAction }: { onAction?: (msg: string) => void }) {
  const multiRef = useRef<AccordionRef>(null);
  const [renderMode, setRenderMode] = useState<"lazy" | "keepMounted">("keepMounted");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "Accordion", icon: "unfold_more" },
          ]}
        />
        <Text as="h1" variant="h2">
          Accordion
        </Text>
      </Stack>

      <DemoSection title="Single Expand with Icons, Disabled Item & Events">
        <Accordion
          defaultExpandedIds={["a1"]}
          onExpand={(id) => onAction?.(`Expanded: ${id}`)}
          onCollapse={(id) => onAction?.(`Collapsed: ${id}`)}
          items={[
            {
              id: "a1",
              title: "DNS Reconciliation",
              icon: "dns",
              content: "Cloudflare records tagged managed-by:devstroop-control.",
            },
            {
              id: "a2",
              title: "ACME Provisioning",
              icon: "verified_user",
              content: "Centralized cert issuance pushed via EdgeSnapshot.",
            },
            {
              id: "a3",
              title: "Maintenance Lock (Disabled)",
              icon: "lock",
              disabled: true,
              content: "Disabled accordion item cannot be toggled.",
            },
          ]}
        />
      </DemoSection>

      <DemoSection title="Multiple Expand, RenderMode & Imperative Ref">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8} wrap>
            <Button size="sm" onClick={() => multiRef.current?.expandAll()}>
              Expand All
            </Button>
            <Button size="sm" onClick={() => multiRef.current?.collapseAll()}>
              Collapse All
            </Button>
            <Button
              size="sm"
              variant={renderMode === "lazy" ? "filled" : "outlined"}
              severity={renderMode === "lazy" ? "primary" : undefined}
              onClick={() => setRenderMode("lazy")}
            >
              lazy
            </Button>
            <Button
              size="sm"
              variant={renderMode === "keepMounted" ? "filled" : "outlined"}
              severity={renderMode === "keepMounted" ? "primary" : undefined}
              onClick={() => setRenderMode("keepMounted")}
            >
              keepMounted
            </Button>
          </Stack>
          <Accordion
            ref={multiRef}
            multiple
            renderMode={renderMode}
            defaultExpandedIds={["m1"]}
            items={[
              { id: "m1", title: "Edge Failover", icon: "sync_alt", content: "Automatic traffic drain to nearest healthy PoP." },
              { id: "m2", title: "Telemetry Pipeline", icon: "monitoring", content: "Structured traces streamed over gRPC." },
              { id: "m3", title: "Audit Retention", icon: "history", content: "Immutable audit logs retained for 90 days." },
            ]}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
