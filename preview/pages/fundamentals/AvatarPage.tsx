import { Avatar, Breadcrumb, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function AvatarPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Fundamentals", icon: "format_shapes" },
              { label: "Avatar", icon: "account_circle" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Avatar
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={12} align="center">
          <Avatar initials="OT" size="sm" />
          <Avatar initials="AB" size="md" />
          <Avatar initials="CD" size="lg" />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
