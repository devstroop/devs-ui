import { useState } from "react";
import {
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  type CardPadding,
  type CardVariant,
  Column,
  Divider,
  Row,
  SelectBar,
  Stack,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const VARIANT_OPTIONS: { label: string; value: CardVariant }[] = [
  { label: "Filled", value: "filled" },
  { label: "Flat", value: "flat" },
  { label: "Outlined", value: "outlined" },
  { label: "Text", value: "text" },
];

const PADDING_OPTIONS: { label: string; value: CardPadding }[] = [
  { label: "None", value: "none" },
  { label: "Small (sm)", value: "sm" },
  { label: "Medium (md)", value: "md" },
  { label: "Large (lg)", value: "lg" },
];

export function CardPage() {
  const [variant, setVariant] = useState<CardVariant>("filled");
  const [padding, setPadding] = useState<CardPadding>("md");

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Card", icon: "crop_landscape" },
              ]}
            />
            <Text as="h1" variant="h2">
              Card
            </Text>
            <Text variant="body2" muted>
              Surface container with four visual variants (filled, flat, outlined, text), configurable padding, and optional header title and action slots.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="basic-card" title="Card with Action" bare>
              <Card title="Edge Cluster" action={<Button size="sm">Inspect</Button>}>
                <Text variant="body2" muted>
                  Default filled surface container with theme-driven elevation, optional header title, and a right-aligned action slot.
                </Text>
              </Card>
            </DemoSection>

            <DemoSection
              id="card-variants"
              title="Card Variants"
              description="Switch between filled, flat, outlined, and text variants to match surface hierarchy."
            >
              <Stack gap={16}>
                <SelectBar
                  options={VARIANT_OPTIONS}
                  value={variant}
                  onChange={(v) => setVariant(v as CardVariant)}
                />
                <Card
                  variant={variant}
                  title={`Variant: ${variant}`}
                  action={
                    <Badge severity="info" shade="lighter" pill>
                      {variant}
                    </Badge>
                  }
                >
                  <Text variant="body2" muted>
                    Filled cards use the primary card background and theme shadow. Flat cards use a subtle surface band without shadow. Outlined cards use a transparent background with a hairline border, and text cards render borderless without elevation.
                  </Text>
                </Card>

                <Row columns={1} columnsMD={2} gap={12}>
                  {VARIANT_OPTIONS.map((opt) => (
                    <Column key={opt.value} span={1}>
                      <Card variant={opt.value} title={opt.label}>
                        <Text variant="body2" muted>
                          {`variant="${opt.value}"`}
                        </Text>
                      </Card>
                    </Column>
                  ))}
                </Row>
              </Stack>
            </DemoSection>

            <DemoSection
              id="card-padding"
              title="Card Padding"
              description="Control inner spacing with none, sm, md (default), or lg padding."
            >
              <Stack gap={16}>
                <SelectBar
                  options={PADDING_OPTIONS}
                  value={padding}
                  onChange={(v) => setPadding(v as CardPadding)}
                />
                <Card variant="outlined" padding={padding}>
                  <Text variant="body2">
                    Inner content with <strong>padding="{padding}"</strong>. Use <code>none</code> when embedding flush tables, media, or custom-padded headers.
                  </Text>
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="structured-card"
              title="Structured Detail Card"
              description="Compose Card with Avatar, Row/Column metadata, Divider, and action buttons."
              bare
            >
              <Card variant="filled">
                <Stack gap={16}>
                  <Stack orientation="horizontal" gap={12} align="center" justify="space-between" wrap>
                    <Stack orientation="horizontal" gap={12} align="center">
                      <Avatar initials="AK" size="md" />
                      <Stack gap={2}>
                        <Text variant="subtitle1">Ananya Kulkarni</Text>
                        <Text variant="caption" muted>
                          Principal Infrastructure Engineer · ap-south-1
                        </Text>
                      </Stack>
                    </Stack>
                    <Badge severity="success" shade="lighter" pill>
                      Active
                    </Badge>
                  </Stack>

                  <Divider />

                  <Row columns={1} columnsSM={3} gap={12}>
                    <Column span={1}>
                      <Stack gap={2}>
                        <Text variant="overline" muted>Cluster</Text>
                        <Text variant="body2">prod-mumbai-02</Text>
                      </Stack>
                    </Column>
                    <Column span={1}>
                      <Stack gap={2}>
                        <Text variant="overline" muted>Release</Text>
                        <Text variant="body2">v0.4.2-rc1</Text>
                      </Stack>
                    </Column>
                    <Column span={1}>
                      <Stack gap={2}>
                        <Text variant="overline" muted>SLA Uptime</Text>
                        <Text variant="body2">99.98%</Text>
                      </Stack>
                    </Column>
                  </Row>

                  <Stack orientation="horizontal" gap={8} justify="end">
                    <Button variant="text" size="sm">View Logs</Button>
                    <Button variant="outlined" size="sm">Configure</Button>
                  </Stack>
                </Stack>
              </Card>
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "basic-card", label: "Card with Action" },
            { id: "card-variants", label: "Card Variants" },
            { id: "card-padding", label: "Card Padding" },
            { id: "structured-card", label: "Structured Detail Card" },
          ]}
        />
      </aside>
    </div>
  );
}
