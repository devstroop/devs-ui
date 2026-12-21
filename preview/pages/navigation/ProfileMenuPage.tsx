import {
  Breadcrumb,
  ProfileMenu,
  Stack,
  Text,
  Icon,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ProfileMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "ProfileMenu", icon: "person" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          ProfileMenu
        </Text>
      </Stack>
      <DemoSection>
        <ProfileMenu
          name="Admin Operator"
          subtitle="ops@devstroop.com"
          items={[
            { key: "prefs", label: "Preferences", icon: <Icon name="settings" size={13} />, onClick: () => onAction("Preferences") },
            { key: "logout", label: "Sign out", icon: <Icon name="logout" size={13} />, danger: true, onClick: () => onAction("Sign out") },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
