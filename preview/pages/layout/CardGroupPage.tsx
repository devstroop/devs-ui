import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  CardGroup,
  type CardVariant,
  Divider,
  ProgressBar,
  SelectBar,
  Stack,
  Switch,
  Text,
  Toc,
  TraceFooter,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const VARIANT_OPTIONS: { label: string; value: CardVariant }[] = [
  { label: "Filled", value: "filled" },
  { label: "Flat", value: "flat" },
  { label: "Outlined", value: "outlined" },
  { label: "Text", value: "text" },
];

const TEAM_PROGRESS = [
  { team: "Core Runtime", lead: "Edge & QUIC", value: 55, status: "On Track" },
  { team: "Control Plane", lead: "ACME & Routing", value: 32, status: "In Progress" },
  { team: "Observability", lead: "Traces & Metrics", value: 76, status: "Ahead" },
];

export function CardGroupPage() {
  const [variant, setVariant] = useState<CardVariant>("filled");
  const [responsive, setResponsive] = useState(true);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "CardGroup", icon: "view_module" },
              ]}
            />
            <Text as="h1" variant="h2">
              CardGroup
            </Text>
            <Text variant="body2" muted>
              Connected flex container that joins sibling Card surfaces with shared outer radii, variant-aware inner seams, and automatic vertical stacking below 576px.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="interactive-card-group"
              title="CardGroup Configuration"
              description="Toggle card variants and responsive stacking to inspect how CardGroup connects adjacent cards."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={16} align="center" wrap>
                  <Stack gap={4}>
                    <Text variant="caption" muted>Card Variant</Text>
                    <SelectBar
                      options={VARIANT_OPTIONS}
                      value={variant}
                      onChange={(v) => setVariant(v as CardVariant)}
                    />
                  </Stack>
                  <Switch
                    checked={responsive}
                    onChange={setResponsive}
                    label="Responsive (< 576px)"
                  />
                </Stack>

                <CardGroup responsive={responsive}>
                  {TEAM_PROGRESS.map((item) => (
                    <Card key={item.team} variant={variant}>
                      <Stack gap={12}>
                        <Stack gap={2}>
                          <Text variant="subtitle1">{item.team}</Text>
                          <Text variant="caption" muted>{item.lead}</Text>
                        </Stack>
                        <ProgressBar value={item.value} showValue aria-label={`${item.team} progress`} />
                        <Text variant="caption" muted>{item.status}</Text>
                      </Stack>
                    </Card>
                  ))}
                </CardGroup>
              </Stack>
            </DemoSection>

            <DemoSection
              id="service-card-group"
              title="Connected Service Status"
              description="Outlined cards collapse adjacent inner borders into a single hairline divider."
              bare
            >
              <Stack gap={12}>
                <CardGroup>
                  <Card
                    variant="outlined"
                    title="Edge Ingress"
                    action={<Badge severity="success" shade="lighter" pill>Online</Badge>}
                  >
                    <Text variant="body2" muted>
                      Handles public HTTPS and QUIC traffic across global PoPs.
                    </Text>
                  </Card>
                  <Card
                    variant="outlined"
                    title="Control Plane"
                    action={<Badge severity="info" shade="lighter" pill>Synced</Badge>}
                  >
                    <Text variant="body2" muted>
                      Manages ACME certificates and routing table snapshots.
                    </Text>
                  </Card>
                  <Card
                    variant="outlined"
                    title="Origin Agent"
                    action={<Badge severity="success" shade="lighter" pill>Connected</Badge>}
                  >
                    <Text variant="body2" muted>
                      Outbound mTLS tunnel from private VPC workloads.
                    </Text>
                  </Card>
                </CardGroup>
                <Divider />
                <TraceFooter items={["pop-ap-south", "trace-8a91c", "v0.4.2"]} />
              </Stack>
            </DemoSection>

            <DemoSection
              id="flat-card-group"
              title="Flat & Non-Responsive Group"
              description="Flat cards add a subtle 1px seam between connected items. Set responsive={false} to keep a horizontal row at all viewport widths."
              bare
            >
              <CardGroup responsive={false}>
                <Card variant="flat">
                  <Stack gap={4}>
                    <Text variant="overline" muted>Requests / min</Text>
                    <Text variant="h4">48.2k</Text>
                  </Stack>
                </Card>
                <Card variant="flat">
                  <Stack gap={4}>
                    <Text variant="overline" muted>P95 Latency</Text>
                    <Text variant="h4">14 ms</Text>
                  </Stack>
                </Card>
                <Card variant="flat">
                  <Stack gap={4}>
                    <Text variant="overline" muted>Error Rate</Text>
                    <Text variant="h4">0.02%</Text>
                  </Stack>
                </Card>
              </CardGroup>
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={[
            { id: "interactive-card-group", label: "CardGroup Configuration" },
            { id: "service-card-group", label: "Connected Service Status" },
            { id: "flat-card-group", label: "Flat & Non-Responsive Group" },
          ]}
        />
      </aside>
    </div>
  );
}
