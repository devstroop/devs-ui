import { Breadcrumb, Gravatar, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const DEFAULT_STYLES = ["retro", "identicon", "monsterid", "wavatar", "robohash", "mp"] as const;

export function GravatarPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Gravatar", icon: "face" },
              ]}
            />
            <Text as="h1" variant="h2">
              Gravatar
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="sizes"
              title="Sizes & Shapes"
              description="Computes an MD5 Gravatar URL from the email address and wraps Avatar with fallback initials."
            >
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                <Gravatar email="ops@devstroop.com" size="sm" />
                <Gravatar email="admin@devstroop.com" size="md" />
                <Gravatar email="edge@devstroop.com" size="lg" />
                <Gravatar email="design@devstroop.com" size="lg" shape="rounded" />
                <Gravatar email="infra@devstroop.com" size={52} shape="square" />
              </Stack>
            </DemoSection>

            <DemoSection
              id="default-styles"
              title="Default Image Generators (defaultImage)"
              description="Choose how Gravatar renders generated avatars when an email has no uploaded photo."
            >
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                {DEFAULT_STYLES.map((style) => (
                  <Stack key={style} gap={4} align="center">
                    <Gravatar email={`${style}@devstroop.com`} defaultImage={style} size="lg" />
                    <Text variant="caption" muted>
                      {style}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="fallback"
              title="Initials Fallback (Empty Email / Offline)"
              description="When no email is provided or Gravatar is unreachable, Gravatar falls back to initials."
            >
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Gravatar email="" fallback="AL" severity="primary" size="md" />
                <Gravatar email="" fallback="GH" severity="success" shade="lighter" size="md" />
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
            { id: "sizes", label: "Sizes & Shapes" },
            { id: "default-styles", label: "Default Image Generators" },
            { id: "fallback", label: "Initials Fallback" },
          ]}
        />
      </aside>
    </div>
  );
}
