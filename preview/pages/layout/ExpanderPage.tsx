import { Breadcrumb, Expander, Icon, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ExpanderPage() {
  return (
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
      </Stack>

      <DemoSection title="Standalone Disclosure Sections" bare>
        <Stack gap={8}>
          <Expander
            header="TLS & ACME Settings"
            icon={<Icon name="lock" size={16} />}
            defaultExpanded
          >
            <Text variant="body2" muted>
              Automatic certificate provisioning via Let&apos;s Encrypt DNS-01 challenge with 30-day
              renewal window.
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
    </Stack>
  );
}
