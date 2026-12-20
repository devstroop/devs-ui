import { Breadcrumb, Gravatar, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function GravatarPage() {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Fundamentals", icon: "format_shapes" },
              { label: "Gravatar", icon: "face" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Gravatar
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={12} align="center">
          <Gravatar email="ops@devstroop.com" size="sm" />
          <Gravatar email="admin@devstroop.com" size="md" />
          <Gravatar email="edge@devstroop.com" size="lg" />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
