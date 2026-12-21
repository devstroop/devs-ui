import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardGroup,
  Divider,
  Row,
  Stack,
  Text,
  Toc,
  TraceFooter,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function CardsPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Layout", icon: "grid_view" },
              { label: "Cards", icon: "crop_landscape" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Cards
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="card-with-action" title="Card with Action" bare>
              <Card title="Edge Cluster" action={<Button size="sm">Inspect</Button>}>
                <Text variant="body2" muted>
                  Standard elevated surface container with optional header title and right-aligned action slot.
                </Text>
              </Card>
            </DemoSection>

            <DemoSection id="cardgroup" title="CardGroup" bare>
              <Stack gap={12}>
                <CardGroup>
                  <Row columns={3} gap={12}>
                    <Card title="Edge Ingress" action={<Badge severity="success" shade="lighter" pill>Online</Badge>}>
                      <Text variant="body2" muted>Handles public HTTPS and QUIC traffic.</Text>
                    </Card>
                    <Card title="Control Plane" action={<Badge severity="info" shade="lighter" pill>Synced</Badge>}>
                      <Text variant="body2" muted>Manages ACME certificates and routing config.</Text>
                    </Card>
                    <Card title="Origin Agent" action={<Badge severity="success" shade="lighter" pill>Connected</Badge>}>
                      <Text variant="body2" muted>Outbound mTLS tunnel from private VPC.</Text>
                    </Card>
                  </Row>
                </CardGroup>
                <Divider />
                <TraceFooter items={["pop-ap-south", "trace-8a91c", "v0.4.2"]} />
              </Stack>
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
          items={
            [
            { id: "card-with-action", label: "Card with Action" },
            { id: "cardgroup", label: "CardGroup" },
            ]
          }
        />
      </aside>
    </div>
  );
}
