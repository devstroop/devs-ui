import { Breadcrumb, Stack, Text, Toc, type TextStyle } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const TEXT_VARIANTS: TextStyle[] = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "subtitle1",
  "subtitle2",
  "body1",
  "body2",
  "button",
  "caption",
  "overline",
];

export function TypographyPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Fundamentals", icon: "format_shapes" },
              { label: "Typography", icon: "title" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Typography
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="typography-scale" title="Typography Scale">
              <Stack gap={8}>
                {TEXT_VARIANTS.map((v) => (
                  <Text key={v} variant={v}>
                    {v} — Devstroop UI Design System
                  </Text>
                ))}
              </Stack>
            </DemoSection>
            <DemoSection id="modifiers" title="Modifiers">
              <Stack gap={8}>
                <Text variant="body2" muted mono>
                  mono muted — devstroop-edge://ap-south-1:443
                </Text>
                <div style={{ maxWidth: 280 }}>
                  <Text variant="body2" truncate>
                    truncate — gateway-ap-south-1-prod-cluster-04.devstroop.internal
                  </Text>
                </div>
                <Text variant="caption" nowrap>
                  nowrap — Single-line status metadata that stays on one line
                </Text>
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
            { id: "typography-scale", label: "Typography Scale" },
            { id: "modifiers", label: "Modifiers" },
            ]
          }
        />
      </aside>
    </div>
  );
}
