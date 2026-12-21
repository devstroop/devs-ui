import { useState } from "react";
import {
  Breadcrumb,
  Card,
  Login,
  SelectBar,
  Stack,
  Text,
  Toc,
  type FormFieldVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function LoginPage({ onAction }: { onAction: (msg: string) => void }) {
  const [username, setUsername] = useState("ops@devstroop.io");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [variant, setVariant] = useState<FormFieldVariant>("filled");
  const [events, setEvents] = useState<string[]>([]);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
    onAction(msg);
  };

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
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
            <Text variant="body2" muted>
              Pre-built sign-in form with controlled/uncontrolled inputs, required validation messages, FormField variants, loading and error states, and localized labels.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="events-and-validation"
              title="Controlled Login, Events & Validation"
              description="Handle onLogin, onRegister, and onResetPassword with custom required messages."
            >
              <Stack gap={12}>
                <Login
                  username={username}
                  password={password}
                  rememberMe={rememberMe}
                  onUsernameChange={setUsername}
                  onPasswordChange={setPassword}
                  onRememberMeChange={setRememberMe}
                  userRequired="Username is required"
                  passwordRequired="Password is required"
                  allowRegister
                  registerMessageText="New here?"
                  registerText="Sign up"
                  allowResetPassword
                  onLogin={(payload) =>
                    logEvent(`onLogin -> ${payload.username} (remember=${payload.rememberMe})`)
                  }
                  onRegister={() => logEvent("onRegister clicked")}
                  onResetPassword={(u) => logEvent(`onResetPassword -> ${u || "(empty)"}`)}
                />
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Event Log
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="simple-and-options"
              title="Simple Login & Feature Toggles"
              description="Hide Remember Me, Register, or Reset Password links to match your auth flow."
            >
              <Stack orientation="horizontal" gap={24} wrap>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <Login
                    allowRememberMe={false}
                    allowRegister={false}
                    allowResetPassword={false}
                    header={<Text variant="h4">Simple Sign In</Text>}
                    onLogin={(p) => logEvent(`Simple login -> ${p.username}`)}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <Login
                    allowRegister
                    allowResetPassword={false}
                    allowRememberMe={false}
                    header={<Text variant="h4">Register Only</Text>}
                    onRegister={() => logEvent("Register clicked")}
                    onLogin={(p) => logEvent(`Register login -> ${p.username}`)}
                  />
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="form-field-variants"
              title="FormField Variants"
              description="Pass formFieldVariant to render inputs inside outlined, filled, or flat FormField containers."
            >
              <Stack gap={12}>
                <SelectBar
                  options={[
                    { label: "Outlined", value: "outlined" },
                    { label: "Filled", value: "filled" },
                    { label: "Flat", value: "flat" },
                  ]}
                  value={variant}
                  onChange={(next) => setVariant(next as FormFieldVariant)}
                />
                <Login
                  formFieldVariant={variant}
                  onLogin={(p) => logEvent(`Variant(${variant}) -> ${p.username}`)}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="error-and-loading"
              title="Error & Loading States"
              description="Show authentication errors via the error prop and lock inputs during submit with loading."
            >
              <Stack orientation="horizontal" gap={24} wrap>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <Login
                    error="Invalid username or password. Please try again."
                    defaultUsername="admin@example.com"
                    onLogin={() => {}}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <Login
                    loading
                    defaultUsername="ops@devstroop.io"
                    onLogin={() => {}}
                  />
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="localization"
              title="Localization"
              description="Override all labels, placeholders, and action texts for any locale."
            >
              <Login
                usernameLabel="Benutzername"
                usernamePlaceholder="E-Mail eingeben"
                passwordLabel="Passwort"
                passwordPlaceholder="Passwort eingeben"
                rememberMeLabel="Angemeldet bleiben"
                loginText="Anmelden"
                resetPasswordText="Passwort vergessen?"
                registerMessageText="Noch kein Konto?"
                registerText="Registrieren"
                allowRegister
                allowResetPassword
                onRegister={() => logEvent("Registrieren clicked")}
                onResetPassword={(u) => logEvent(`Passwort vergessen -> ${u || "(empty)"}`)}
                onLogin={(p) => logEvent(`Anmelden -> ${p.username}`)}
              />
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
            { id: "events-and-validation", label: "Events & Validation" },
            { id: "simple-and-options", label: "Simple & Toggles" },
            { id: "form-field-variants", label: "FormField Variants" },
            { id: "error-and-loading", label: "Error & Loading" },
            { id: "localization", label: "Localization" },
          ]}
        />
      </aside>
    </div>
  );
}
