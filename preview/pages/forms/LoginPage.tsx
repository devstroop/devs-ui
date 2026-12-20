import { useState } from "react";
import { Breadcrumb, Card, Login, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function LoginPage({ onAction }: { onAction: (msg: string) => void }) {
  const [error, setError] = useState<string | undefined>();

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Forms", icon: "tune" },
            { label: "Login", icon: "login" },
          ]}
        />
        <Text as="h1" variant="h2">
          Login
        </Text>
      </Stack>

      <DemoSection title="Standard Authentication Form" bare>
        <Card variant="outlined" style={{ maxWidth: 400 }}>
          <Login
            header={
              <Stack gap={4}>
                <Text variant="h4">Welcome back</Text>
                <Text variant="caption" muted>
                  Sign in to your Devstroop workspace
                </Text>
              </Stack>
            }
            defaultUsername="ops@devstroop.io"
            allowRememberMe
            allowRegister
            allowResetPassword
            error={error}
            onLogin={({ username, password, rememberMe }) => {
              if (password.length < 4) {
                setError("Password must be at least 4 characters.");
                return;
              }
              setError(undefined);
              onAction(`Signed in as ${username} (remember: ${rememberMe})`);
            }}
            onRegister={() => onAction("Register clicked")}
            onResetPassword={(user) => onAction(`Reset requested for ${user || "(empty)"}`)}
          />
        </Card>
      </DemoSection>
    </Stack>
  );
}
