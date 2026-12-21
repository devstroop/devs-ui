import { Breadcrumb, Stack, Text, Toc, type TextStyle } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const DISPLAY_VARIANTS: TextStyle[] = [
  "display1",
  "display2",
  "display3",
  "display4",
  "display5",
  "display6",
];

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
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Typography", icon: "title" },
              ]}
            />
            <Text as="h1" variant="h2">
              Typography
            </Text>
          </Stack>
          <Stack gap={24}>
            <DemoSection id="display-scale" title="Display Scale (display1–display6)">
              <Stack gap={8}>
                {DISPLAY_VARIANTS.map((v) => (
                  <Text key={v} variant={v}>
                    {v} — Display Heading
                  </Text>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="typography-scale" title="Typography Scale">
              <Stack gap={8}>
                {TEXT_VARIANTS.map((v) => (
                  <Text key={v} variant={v}>
                    {v} — Devs UI Design System
                  </Text>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="semantic-tags"
              title="Visual Variant vs. Semantic Tag (as)"
              description="Decouple visual style from the rendered HTML tag to preserve accessible heading hierarchy."
            >
              <Stack gap={8}>
                <Text variant="h5" as="h2">
                  variant=&quot;h5&quot; rendered as &lt;h2&gt;
                </Text>
                <Text variant="overline" as="p">
                  variant=&quot;overline&quot; rendered as &lt;p&gt;
                </Text>
                <Text variant="body2" as="pre" mono>
                  variant=&quot;body2&quot; as=&quot;pre&quot; — const theme = &quot;default&quot;;
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection id="alignment" title="Text Alignment">
              <Stack gap={8}>
                <Text align="left" as="p">
                  Left aligned text (align=&quot;left&quot;)
                </Text>
                <Text align="center" as="p">
                  Center aligned text (align=&quot;center&quot;)
                </Text>
                <Text align="right" as="p">
                  Right aligned text (align=&quot;right&quot;)
                </Text>
                <Text align="justify" as="p">
                  Justified paragraph text (align=&quot;justify&quot;) distributes spacing evenly
                  across each line so both the left and right margins align cleanly in multi-line
                  copy blocks.
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection id="functional-colors" title="Functional Ink Colors">
              <Stack gap={8}>
                <Text style={{ color: "var(--ui-ink-primary)" }}>
                  --ui-ink-primary — Primary body copy
                </Text>
                <Text style={{ color: "var(--ui-ink-heading)" }}>
                  --ui-ink-heading — Heading ink
                </Text>
                <Text style={{ color: "var(--ui-ink-secondary)" }}>
                  --ui-ink-secondary — Secondary supporting text
                </Text>
                <Text style={{ color: "var(--ui-ink-muted)" }}>
                  --ui-ink-muted — Muted metadata &amp; captions
                </Text>
                <Text style={{ color: "var(--ui-brand-text)" }}>
                  --ui-brand-text — Brand emphasis
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection id="modifiers" title="Modifiers & Anchor Heading">
              <Stack gap={8}>
                <Text variant="h4" as="h3" anchor="anchor-heading-demo">
                  Auto-slugified Anchor Heading (hover or click #)
                </Text>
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
          items={[
            { id: "display-scale", label: "Display Scale (display1–display6)" },
            { id: "typography-scale", label: "Typography Scale" },
            { id: "semantic-tags", label: "Visual Variant vs. Semantic Tag" },
            { id: "alignment", label: "Text Alignment" },
            { id: "functional-colors", label: "Functional Ink Colors" },
            { id: "modifiers", label: "Modifiers & Anchor Heading" },
          ]}
        />
      </aside>
    </div>
  );
}
