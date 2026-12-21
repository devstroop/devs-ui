import { Breadcrumb, Column, Image, Row, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_BANNER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120'%3E%3Crect width='320' height='120' fill='%230051c3'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='16'%3EDevs UI Banner (320x120)%3C/text%3E%3C/svg%3E";

const SAMPLE_SQUARE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect width='160' height='160' fill='%23059669'/%3E%3Ccircle cx='80' cy='80' r='44' fill='white' fill-opacity='0.25'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='14'%3E160x160%3C/text%3E%3C/svg%3E";

export function ImagePage({ onAction }: { onAction?: (msg: string) => void }) {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Image", icon: "image" },
              ]}
            />
            <Text as="h1" variant="h2">
              Image
            </Text>
          </Stack>
          <Stack gap={24}>
            <DemoSection id="image-default" title="Default & Rounded (Data URI)">
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                <Stack gap={4}>
                  <Text variant="caption" muted>
                    Default
                  </Text>
                  <Image src={SAMPLE_BANNER} alt="Devs UI Banner" width={280} height={105} />
                </Stack>
                <Stack gap={4}>
                  <Text variant="caption" muted>
                    Rounded
                  </Text>
                  <Image
                    src={SAMPLE_BANNER}
                    alt="Devs UI Banner rounded"
                    width={280}
                    height={105}
                    rounded
                  />
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="object-fit"
              title="Object Fit Modes (cover, contain, fill)"
              description="Control how an image fills a fixed bounding box."
            >
              <Row gap={16}>
                {(["cover", "contain", "fill"] as const).map((fit) => (
                  <Column key={fit} span={12} spanSM={4}>
                    <Stack gap={6}>
                      <Text variant="caption" muted>
                        fit=&quot;{fit}&quot;
                      </Text>
                      <div
                        style={{
                          border: "1px dashed var(--ui-border-strong)",
                          borderRadius: "var(--ui-radius-sm)",
                          overflow: "hidden",
                          width: 200,
                          height: 110,
                          background: "var(--ui-surface-subtle)",
                        }}
                      >
                        <Image
                          src={SAMPLE_SQUARE}
                          alt={`Fit ${fit}`}
                          width={200}
                          height={110}
                          fit={fit}
                        />
                      </div>
                    </Stack>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="clickable"
              title="Clickable & Keyboard Accessible"
              description="Passing onClick adds role='button', tabIndex=0, and Enter/Space activation."
            >
              <Image
                src={SAMPLE_BANNER}
                alt="Interactive Devs UI Banner"
                width={300}
                height={112}
                rounded
                onClick={() => onAction?.("Image activated via click or keyboard")}
              />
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
            { id: "image-default", label: "Default & Rounded" },
            { id: "object-fit", label: "Object Fit Modes" },
            { id: "clickable", label: "Clickable & Keyboard" },
          ]}
        />
      </aside>
    </div>
  );
}
