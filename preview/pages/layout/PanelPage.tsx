import { useState } from "react";
import { Badge, Breadcrumb, Button, Icon, Panel, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function PanelPage({ onAction }: { onAction: (msg: string) => void }) {
  const [controlledCollapsed, setControlledCollapsed] = useState(false);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Panel", icon: "web_asset" },
              ]}
            />
            <Text as="h1" variant="h2">
              Panel
            </Text>
            <Text variant="body2" muted>
              Titled container with optional collapse toggle, header actions, icon styling,
              collapsed summary preview, and footer slot.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="collapsible-summary"
              title="Collapsible Panel with Summary & Footer"
              description="Toggle the header button to swap the body and footer with the collapsed summary."
              bare
            >
              <Panel
                header="Edge Cluster Configuration"
                subtitle="ap-south-1 · 3 active nodes"
                icon={<Icon name="dns" size={18} />}
                collapsible
                onCollapsedChange={(next) =>
                  onAction(next ? "Panel collapsed" : "Panel expanded")
                }
                actions={
                  <Button size="sm" onClick={() => onAction("Synced cluster config")}>
                    Sync
                  </Button>
                }
                summary={
                  <Stack orientation="horizontal" gap={8} align="center">
                    <Badge severity="success" shade="lighter" pill>
                      Healthy
                    </Badge>
                    <Text variant="caption" muted>
                      Collapsed summary visible while body is hidden.
                    </Text>
                  </Stack>
                }
                footer={
                  <Text variant="caption" muted>
                    Last reconciled 2 minutes ago
                  </Text>
                }
              >
                <Text variant="body2" muted>
                  Panels provide structured header, subtitle, action, collapsed summary, and footer
                  slots for dashboard sections and inspector panes.
                </Text>
              </Panel>
            </DemoSection>

            <DemoSection
              id="controlled-default"
              title="Controlled & Default Collapsed"
              description="Bind collapsed and onCollapsedChange for external control, or use defaultCollapsed for uncontrolled initial state."
              bare
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} align="center">
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() => setControlledCollapsed((prev) => !prev)}
                  >
                    {controlledCollapsed ? "Expand panel" : "Collapse panel"}
                  </Button>
                  <Text variant="caption" muted>
                    State: {controlledCollapsed ? "collapsed" : "expanded"}
                  </Text>
                </Stack>

                <Panel
                  header="Controlled Telemetry Settings"
                  icon="monitoring"
                  collapsible
                  collapsed={controlledCollapsed}
                  onCollapsedChange={(next) => {
                    setControlledCollapsed(next);
                    onAction(`Controlled panel ${next ? "collapsed" : "expanded"}`);
                  }}
                  summary={
                    <Text variant="caption" muted>
                      Metrics export enabled · 15s scrape interval
                    </Text>
                  }
                >
                  <Text variant="body2" muted>
                    This panel stays synchronized with the button above via the controlled{" "}
                    <code>collapsed</code> prop.
                  </Text>
                </Panel>

                <Panel
                  header="Advanced Diagnostics"
                  icon="troubleshoot"
                  collapsible
                  defaultCollapsed
                  summary={
                    <Text variant="caption" muted>
                      Starts collapsed via defaultCollapsed.
                    </Text>
                  }
                >
                  <Text variant="body2" muted>
                    Diagnostic traces and packet capture buffers are only revealed when expanded.
                  </Text>
                </Panel>
              </Stack>
            </DemoSection>

            <DemoSection
              id="styling-static"
              title="Icon Color, Custom Tooltips & Static Panel"
              description="Pass a string icon with iconColor, customize collapse/expand tooltips, or omit collapsible for a static container."
              bare
            >
              <Stack gap={12}>
                <Panel
                  header="Security Policy"
                  icon="shield"
                  iconColor="var(--ui-brand)"
                  collapsible
                  collapseTitle="Hide policy rules"
                  expandTitle="Show policy rules"
                  collapseAriaLabel="Hide security policy"
                  expandAriaLabel="Show security policy"
                  summary={
                    <Text variant="caption" muted>
                      Hover the toggle icon to see the custom expand tooltip.
                    </Text>
                  }
                >
                  <Text variant="body2" muted>
                    Hover the toggle button to inspect the custom <code>collapseTitle</code> and{" "}
                    <code>expandTitle</code> attributes.
                  </Text>
                </Panel>

                <Panel
                  header="Static Summary Panel"
                  subtitle="Always visible (collapsible omitted)"
                  icon="info"
                  footer={
                    <Text variant="caption" muted>
                      Read-only metadata
                    </Text>
                  }
                >
                  <Text variant="body2" muted>
                    Without <code>collapsible</code>, the panel renders as a fixed container with no
                    toggle button.
                  </Text>
                </Panel>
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
            { id: "collapsible-summary", label: "Collapsible with Summary" },
            { id: "controlled-default", label: "Controlled & Default" },
            { id: "styling-static", label: "Icon Color & Static Panel" },
          ]}
        />
      </aside>
    </div>
  );
}
