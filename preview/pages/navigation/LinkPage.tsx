import { Badge, Breadcrumb, NavLink, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function LinkPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "Link", icon: "link" },
          ]}
        />
        <Text as="h1" variant="h2">
          Link
        </Text>
      </Stack>

      <DemoSection title="Internal, External, Active & Disabled">
        <Stack orientation="horizontal" gap={16} wrap>
          <NavLink
            href="#docs"
            text="Internal Link"
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: Internal");
            }}
          />
          <NavLink
            href="#active"
            text="Active Page Link"
            active
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: Active");
            }}
          />
          <NavLink href="https://example.com" external text="External Link" />
          <NavLink href="#disabled" disabled text="Disabled Link" />
        </Stack>
      </DemoSection>

      <DemoSection title="Icons, Underline Modes & Custom Child Content">
        <Stack orientation="horizontal" gap={16} wrap align="center">
          <NavLink
            href="#guide"
            icon="menu_book"
            iconColor="var(--dx-brand)"
            text="Guide (Icon)"
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: Guide");
            }}
          />
          <NavLink
            href="#always"
            underline="always"
            text="Always Underlined"
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: Always");
            }}
          />
          <NavLink
            href="#none"
            underline="none"
            text="No Underline"
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: None");
            }}
          />
          <NavLink
            href="#changelog"
            onClick={(e) => {
              e.preventDefault();
              onAction("NavLink: Changelog");
            }}
          >
            <Stack orientation="horizontal" gap={6} align="center">
              <span>Release Notes</span>
              <Badge severity="info">v0.1</Badge>
            </Stack>
          </NavLink>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
