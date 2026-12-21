import { useState } from "react";
import {
  AppearanceToggle,
  Badge,
  Breadcrumb,
  Stack,
  Table,
  Text,
  Toc,
  type ResolvedColorMode,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const KEYBOARD_NAV = [
  { key: "Tab", action: "Move keyboard focus to the AppearanceToggle button." },
  { key: "Enter", action: "Toggle between light and dark appearance." },
  { key: "Space", action: "Toggle between light and dark appearance." },
];

export function AppearanceTogglePage({ onAction }: { onAction: (msg: string) => void }) {
  const [controlledMode, setControlledMode] = useState<ResolvedColorMode>("light");

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "AppearanceToggle", icon: "contrast" },
              ]}
            />
            <Text as="h1" variant="h2">
              AppearanceToggle
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="variants" title="Variants & Sizes">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <AppearanceToggle
                  variant="text"
                  onModeChange={(next) => onAction(`Switched color mode to ${next}`)}
                />
                <AppearanceToggle variant="outlined" />
                <AppearanceToggle variant="filled" severity="primary" />
                <AppearanceToggle variant="flat" severity="primary" shade="lighter" showLabel />
              </Stack>
            </DemoSection>

            <DemoSection id="controlled" title="Controlled Mode">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <AppearanceToggle
                  mode={controlledMode}
                  variant="outlined"
                  showLabel
                  onModeChange={(next) => {
                    setControlledMode(next);
                    onAction(`Controlled mode: ${next}`);
                  }}
                />
                <Badge severity="info" shade="lighter" pill>
                  Active: {controlledMode}
                </Badge>
              </Stack>
            </DemoSection>

            <DemoSection id="keyboard-navigation" title="Keyboard Navigation" bare>
              <Table>
                <thead>
                  <tr>
                    <th>Key</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {KEYBOARD_NAV.map((row) => (
                    <tr key={row.key}>
                      <td>
                        <code className="ui-mono">{row.key}</code>
                      </td>
                      <td>{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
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
            { id: "variants", label: "Variants & Sizes" },
            { id: "controlled", label: "Controlled Mode" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
