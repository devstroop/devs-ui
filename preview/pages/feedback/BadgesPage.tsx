import { Badge, Breadcrumb, Stack, StatusPill, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function BadgesPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "Badges", icon: "sell" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Badges
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="badge" title="Badge">
              <Stack orientation="horizontal" gap={8} wrap>
                <Badge tone="info">Info</Badge>
                <Badge tone="ok">OK</Badge>
                <Badge tone="warn">Warn</Badge>
                <Badge tone="err">Error</Badge>
              </Stack>
            </DemoSection>

            <DemoSection id="statuspill" title="StatusPill">
              <Stack orientation="horizontal" gap={8} wrap>
                <StatusPill tone="ok">Online</StatusPill>
                <StatusPill tone="warn">Degraded</StatusPill>
                <StatusPill tone="err">Offline</StatusPill>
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
            { id: "badge", label: "Badge" },
            { id: "statuspill", label: "StatusPill" },
            ]
          }
        />
      </aside>
    </div>
  );
}
