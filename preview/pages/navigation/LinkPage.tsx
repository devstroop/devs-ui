import { Breadcrumb, NavLink, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function LinkPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Link", icon: "link" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Link
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={16} wrap>
          <NavLink
            href="#docs"
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: Docs");
            }}
          >
            Internal Link
          </NavLink>
          <NavLink href="https://example.com" external>
            External Link
          </NavLink>
          <NavLink href="#disabled" disabled>
            Disabled Link
          </NavLink>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
