import { useState } from "react";
import { Breadcrumb, Button, Expander, Icon, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ExpanderPage() {
  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Expander", icon: "expand_more" },
              ]}
            />
            <Text as="h1" variant="h2">
              Expander
            </Text>
            <Text variant="body2" muted>
              Standalone accessible disclosure container supporting uncontrolled default state,
              controlled expansion, icons, and disabled state.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="disclosure-sections" title="Standalone Disclosure Sections" bare>
              <Stack gap={8}>
                <Expander
                  header="TLS & ACME Settings"
                  icon={<Icon name="lock" size={16} />}
                  defaultExpanded
                >
                  <Text variant="body2" muted>
                    Automatic certificate provisioning via Let&apos;s Encrypt DNS-01 challenge with
                    30-day renewal window.
                  </Text>
                </Expander>
                <Expander header="Rate Limiting Rules" icon={<Icon name="speed" size={16} />}>
                  <Text variant="body2" muted>
                    1,200 requests/min per IP with burst allowance of 150.
                  </Text>
                </Expander>
                <Expander header="Deprecated Legacy Flags" disabled>
                  <Text variant="body2" muted>
                    Disabled expander cannot be toggled.
                  </Text>
                </Expander>
              </Stack>
            </DemoSection>

            <DemoSection
              id="controlled-expander"
              title="Controlled Expander"
              description="Bind expanded and onExpandedChange to synchronize disclosure state externally."
              bare
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} align="center">
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() => setControlledOpen((prev) => !prev)}
                  >
                    {controlledOpen ? "Collapse details" : "Expand details"}
                  </Button>
                  <Text variant="caption" muted>
                    State: {controlledOpen ? "open" : "closed"}
                  </Text>
                </Stack>
                <Expander
                  header="Audit Log Retention"
                  icon={<Icon name="history" size={16} />}
                  expanded={controlledOpen}
                  onExpandedChange={setControlledOpen}
                >
                  <Text variant="body2" muted>
                    Structured request logs are retained for 90 days in encrypted object storage.
                  </Text>
                </Expander>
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
            { id: "disclosure-sections", label: "Standalone Sections" },
            { id: "controlled-expander", label: "Controlled Expander" },
          ]}
        />
      </aside>
    </div>
  );
}
