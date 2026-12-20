import { Breadcrumb, Image, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SAMPLE_BANNER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120'%3E%3Crect width='320' height='120' fill='%230051c3'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='16'%3EDevstroop UI Banner%3C/text%3E%3C/svg%3E";

export function ImagePage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Fundamentals", icon: "format_shapes" },
              { label: "Image", icon: "image" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Image
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="image-default" title="Image (Default)">
              <Image
                src={SAMPLE_BANNER}
                alt="Devstroop UI Banner"
                width={320}
                height={120}
              />
            </DemoSection>

            <DemoSection id="image-rounded" title="Image (Rounded)">
              <Image
                src={SAMPLE_BANNER}
                alt="Devstroop UI Banner rounded"
                width={320}
                height={120}
                rounded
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
          items={
            [
            { id: "image-default", label: "Image (Default)" },
            { id: "image-rounded", label: "Image (Rounded)" },
            ]
          }
        />
      </aside>
    </div>
  );
}
