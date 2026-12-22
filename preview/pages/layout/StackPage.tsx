import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Divider,
  SelectBar,
  Stack,
  Switch,
  Text,
  Toc,
  type StackAlign,
  type StackJustify,
  type StackWrap,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const ITEM_STYLE = {
  padding: "10px 14px",
  borderRadius: "var(--dx-radius-md)",
  background: "var(--dx-surface-subtle)",
  border: "1px solid var(--dx-border-hairline)",
};

export function StackPage() {
  const [orientation, setOrientation] = useState<"vertical" | "horizontal">("horizontal");
  const [reverse, setReverse] = useState(false);
  const [align, setAlign] = useState<StackAlign>("center");
  const [justify, setJustify] = useState<StackJustify>("start");
  const [wrap, setWrap] = useState<StackWrap>("wrap");
  const [gap, setGap] = useState<number>(12);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Stack", icon: "view_stream" },
              ]}
            />
            <Text as="h1" variant="h2">
              Stack
            </Text>
            <Text variant="body2" muted>
              Flexbox container for linear vertical or horizontal layouts with configurable gap,
              alignment, justification, reversal, and wrapping.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="interactive-playground"
              title="Interactive Stack Playground"
              description="Experiment with orientation, reverse, wrap, gap, align, and justify."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={16} wrap align="center">
                  <Stack gap={4}>
                    <Text variant="caption" muted>orientation</Text>
                    <SelectBar
                      size="sm"
                      value={orientation}
                      onChange={(v) => setOrientation((v as "vertical" | "horizontal") ?? "horizontal")}
                      options={[
                        { value: "horizontal", label: "Horizontal" },
                        { value: "vertical", label: "Vertical" },
                      ]}
                    />
                  </Stack>
                  <Stack gap={4}>
                    <Text variant="caption" muted>gap</Text>
                    <SelectBar
                      size="sm"
                      value={gap}
                      onChange={(v) => setGap(Number(v))}
                      options={[
                        { value: 0, label: "0" },
                        { value: 8, label: "8px" },
                        { value: 12, label: "12px" },
                        { value: 24, label: "24px" },
                      ]}
                    />
                  </Stack>
                  <Switch checked={reverse} onChange={setReverse} label="Reverse" />
                </Stack>

                <Stack orientation="horizontal" gap={16} wrap align="center">
                  <Stack gap={4}>
                    <Text variant="caption" muted>align</Text>
                    <SelectBar
                      size="sm"
                      value={align}
                      onChange={(v) => setAlign((v as StackAlign) ?? "center")}
                      options={[
                        { value: "stretch", label: "stretch" },
                        { value: "start", label: "start" },
                        { value: "center", label: "center" },
                        { value: "end", label: "end" },
                        { value: "baseline", label: "baseline" },
                      ]}
                    />
                  </Stack>
                  <Stack gap={4}>
                    <Text variant="caption" muted>justify</Text>
                    <SelectBar
                      size="sm"
                      value={justify}
                      onChange={(v) => setJustify((v as StackJustify) ?? "start")}
                      options={[
                        { value: "start", label: "start" },
                        { value: "center", label: "center" },
                        { value: "end", label: "end" },
                        { value: "space-between", label: "between" },
                        { value: "space-around", label: "around" },
                        { value: "space-evenly", label: "evenly" },
                      ]}
                    />
                  </Stack>
                  <Stack gap={4}>
                    <Text variant="caption" muted>wrap</Text>
                    <SelectBar
                      size="sm"
                      value={String(wrap)}
                      onChange={(v) => setWrap((v as StackWrap) ?? "nowrap")}
                      options={[
                        { value: "nowrap", label: "nowrap" },
                        { value: "wrap", label: "wrap" },
                        { value: "wrap-reverse", label: "wrap-reverse" },
                      ]}
                    />
                  </Stack>
                </Stack>

                <Stack
                  orientation={orientation}
                  reverse={reverse}
                  align={align}
                  justify={justify}
                  wrap={wrap}
                  gap={gap}
                  style={{
                    minHeight: 120,
                    padding: 12,
                    borderRadius: "var(--dx-radius-md)",
                    border: "1px dashed var(--dx-border-strong)",
                  }}
                >
                  <div style={ITEM_STYLE}>
                    <Text variant="body2">Item 1</Text>
                  </div>
                  <div style={{ ...ITEM_STYLE, padding: "18px 20px" }}>
                    <Text variant="body2">Item 2 (Tall)</Text>
                  </div>
                  <div style={ITEM_STYLE}>
                    <Text variant="body2">Item 3</Text>
                  </div>
                  <div style={ITEM_STYLE}>
                    <Text variant="body2">Item 4</Text>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="horizontal-stack" title="Horizontal Stack">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Badge severity="success" shade="lighter" pill>edge-alpha</Badge>
                <Badge severity="info" shade="lighter" pill>edge-beta</Badge>
                <Badge severity="warning" shade="lighter" pill>edge-gamma</Badge>
                <Badge severity="danger" shade="lighter" pill>edge-delta</Badge>
              </Stack>
            </DemoSection>

            <DemoSection id="vertical-stack-with-divider" title="Vertical Stack with Divider">
              <Stack gap={8}>
                <Text variant="subtitle2">Primary Tunnel</Text>
                <Text variant="body2" muted>TLS 1.3 terminated at edge ingress with automatic ACME renewal.</Text>
                <Divider />
                <Text variant="subtitle2">Failover Policy</Text>
                <Text variant="body2" muted>Automatic drain to nearest healthy PoP within 250ms.</Text>
              </Stack>
            </DemoSection>

            <DemoSection id="space-between-justification" title="Space-Between Justification">
              <Stack orientation="horizontal" justify="space-between" align="center">
                <Text variant="subtitle2">Cluster Version</Text>
                <Text variant="body2" mono muted>v0.4.2</Text>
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
            { id: "interactive-playground", label: "Interactive Playground" },
            { id: "horizontal-stack", label: "Horizontal Stack" },
            { id: "vertical-stack-with-divider", label: "Vertical Stack with Divider" },
            { id: "space-between-justification", label: "Space-Between Justification" },
          ]}
        />
      </aside>
    </div>
  );
}
