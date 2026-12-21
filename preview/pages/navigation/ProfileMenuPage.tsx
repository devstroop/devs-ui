import {
  Avatar,
  Breadcrumb,
  ProfileMenu,
  Stack,
  Text,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ProfileMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "ProfileMenu", icon: "person" },
          ]}
        />
        <Text as="h1" variant="h2">
          ProfileMenu
        </Text>
      </Stack>

      <DemoSection title="Default ProfileMenu with Links, Dividers & renderIcon">
        <ProfileMenu
          name="Admin Operator"
          subtitle="ops@devstroop.com"
          items={[
            { key: "profile", label: "Profile", icon: "account_circle", href: "#profile", onClick: () => onAction("Profile") },
            { key: "prefs", label: "Preferences", icon: "settings", onClick: () => onAction("Preferences") },
            { key: "docs", label: "Documentation", icon: "open_in_new", href: "https://example.com", target: "_blank" },
            { key: "div", divider: true },
            { key: "logout", label: "Sign out", icon: "logout", danger: true, onClick: () => onAction("Sign out") },
          ]}
        />
      </DemoSection>

      <DemoSection title="Custom Avatar-Only Trigger Template (showIcon=false)">
        <ProfileMenu
          name="Ada Lovelace"
          showIcon={false}
          toggleAriaLabel="Open Ada Lovelace account menu"
          template={<Avatar initials="AL" size="sm" />}
          items={[
            { key: "account", label: "Account", icon: "person", onClick: () => onAction("Account") },
            { key: "billing", label: "Billing", icon: "credit_card", onClick: () => onAction("Billing") },
            { key: "div", divider: true },
            { key: "signout", label: "Sign out", icon: "logout", danger: true, onClick: () => onAction("Sign out") },
          ]}
        />
      </DemoSection>
    </Stack>
  );
}
