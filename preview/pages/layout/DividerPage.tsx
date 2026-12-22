import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  Divider,
  SelectBar,
  Stack,
  Switch,
  Text,
  Toc,
  type DividerAlignment,
  type DividerLineType,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function DividerPage() {
  const [lineType, setLineType] = useState<DividerLineType>("solid");
  const [alignment, setAlignment] = useState<DividerAlignment>("center");
  const [inset, setInset] = useState(false);
  const [thickness, setThickness] = useState("1px");
  const [gap, setGap] = useState("12px");

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Divider", icon: "horizontal_rule" },
              ]}
            />
            <Text as="h1" variant="h2">
              Divider
            </Text>
            <Text variant="body2" muted>
              Separates content horizontally or vertically with optional text, icons, custom
              children, alignment, line styles, thickness, color, inset, and outer spacing.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="horizontal-divider"
              title="Horizontal & Inset"
              description="Default horizontal divider spans full width; inset shortens both ends."
            >
              <Stack gap={8}>
                <Switch checked={inset} onChange={setInset} label="Inset (2rem)" />
                <Card variant="outlined">
                  <Text variant="body2">Primary ingress configuration</Text>
                  <Divider inset={inset ? "2rem" : false} />
                  <Text variant="body2" muted>
                    Fallback routing policy
                  </Text>
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="vertical-divider"
              title="Vertical Divider"
              description="Stretches automatically inside horizontal flex containers, with or without a label."
            >
              <Stack gap={16}>
                <Card variant="outlined">
                  <Stack orientation="horizontal" align="center" gap={12}>
                    <Button size="sm" variant="filled" severity="primary">
                      Save
                    </Button>
                    <Divider orientation="vertical" lineType="dashed" />
                    <Button size="sm" variant="outlined">
                      Duplicate
                    </Button>
                    <Divider orientation="vertical" />
                    <Button size="sm" variant="text" severity="danger">
                      Delete
                    </Button>
                  </Stack>
                </Card>

                <Card variant="outlined">
                  <Stack orientation="horizontal" align="stretch" gap={16} style={{ minHeight: 110 }}>
                    <Stack gap={4} style={{ flex: 1, justifyContent: "center" }}>
                      <Text variant="subtitle2">Primary Region</Text>
                      <Text variant="body2" muted>
                        Active-active ingress in ap-south-1
                      </Text>
                    </Stack>
                    <Divider orientation="vertical" text="OR" />
                    <Stack gap={4} style={{ flex: 1, justifyContent: "center" }}>
                      <Text variant="subtitle2">Failover Region</Text>
                      <Text variant="body2" muted>
                        Warm standby in eu-central-1
                      </Text>
                    </Stack>
                  </Stack>
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="content-alignment"
              title="Text, Icon & Custom Content"
              description="Place text, an icon, or custom children at start, center, or end."
            >
              <Stack gap={12}>
                <SelectBar
                  size="sm"
                  value={alignment}
                  onChange={(v) => setAlignment((v as DividerAlignment) ?? "center")}
                  options={[
                    { value: "start", label: "Start" },
                    { value: "center", label: "Center" },
                    { value: "end", label: "End" },
                  ]}
                />
                <Card variant="outlined">
                  <Divider text="OR" alignment={alignment} />
                  <Divider icon="dns" text="Cluster Settings" alignment={alignment} />
                  <Divider alignment={alignment}>
                    <Badge severity="info" variant="flat" pill>
                      Custom Badge Slot
                    </Badge>
                  </Divider>
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="appearance"
              title="Line Type, Thickness, Color & Gap"
              description="Customize line style, thickness, color token, and outer spacing."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" align="center" gap={12} wrap>
                  <SelectBar
                    size="sm"
                    value={lineType}
                    onChange={(v) => setLineType((v as DividerLineType) ?? "solid")}
                    options={[
                      { value: "solid", label: "Solid" },
                      { value: "dashed", label: "Dashed" },
                      { value: "dotted", label: "Dotted" },
                    ]}
                  />
                  <SelectBar
                    size="sm"
                    value={thickness}
                    onChange={(v) => setThickness(v ?? "1px")}
                    options={[
                      { value: "1px", label: "1px" },
                      { value: "2px", label: "2px" },
                      { value: "4px", label: "4px" },
                    ]}
                  />
                  <SelectBar
                    size="sm"
                    value={gap}
                    onChange={(v) => setGap(v ?? "12px")}
                    options={[
                      { value: "6px", label: "Gap 6px" },
                      { value: "12px", label: "Gap 12px" },
                      { value: "24px", label: "Gap 24px" },
                    ]}
                  />
                </Stack>
                <Card variant="outlined">
                  <Text variant="body2">Section above</Text>
                  <Divider
                    lineType={lineType}
                    thickness={thickness}
                    gap={gap}
                    color="var(--dx-brand)"
                    text={`${lineType} · ${thickness}`}
                  />
                  <Text variant="body2" muted>
                    Section below
                  </Text>
                </Card>
              </Stack>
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
            { id: "horizontal-divider", label: "Horizontal & Inset" },
            { id: "vertical-divider", label: "Vertical Divider" },
            { id: "content-alignment", label: "Text, Icon & Custom Content" },
            { id: "appearance", label: "Line Type & Appearance" },
          ]}
        />
      </aside>
    </div>
  );
}
