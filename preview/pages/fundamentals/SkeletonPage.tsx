import { Breadcrumb, Skeleton, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function SkeletonPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Fundamentals", icon: "format_shapes" },
              { label: "Skeleton", icon: "view_agenda" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Skeleton
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="skeleton-profile-row" title="Skeleton (Profile Row)">
              <Stack orientation="horizontal" gap={16} align="center">
                <Skeleton variant="circular" width={40} height={40} />
                <Stack gap={6} style={{ flex: 1 }}>
                  <Skeleton variant="text" width="45%" height={14} />
                  <Skeleton variant="text" width="80%" height={12} />
                </Stack>
                <Skeleton variant="rectangular" width={120} height={40} />
              </Stack>
            </DemoSection>

            <DemoSection id="skeleton-content-block" title="Skeleton (Content Block)">
              <Stack gap={8}>
                <Skeleton variant="text" width="35%" height={18} />
                <Skeleton variant="text" width="100%" height={12} />
                <Skeleton variant="text" width="90%" height={12} />
                <Skeleton variant="rectangular" width="100%" height={72} />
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
            { id: "skeleton-profile-row", label: "Skeleton (Profile Row)" },
            { id: "skeleton-content-block", label: "Skeleton (Content Block)" },
            ]
          }
        />
      </aside>
    </div>
  );
}
