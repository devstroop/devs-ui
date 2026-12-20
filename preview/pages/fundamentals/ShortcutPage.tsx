import { useState } from "react";
import { Badge, Breadcrumb, Shortcut, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ShortcutPage({ onAction }: { onAction: (msg: string) => void }) {
  const [count, setCount] = useState(0);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Fundamentals", icon: "format_shapes" },
            { label: "Shortcut", icon: "keyboard" },
          ]}
        />
        <Text as="h1" variant="h2">
          Shortcut
        </Text>
      </Stack>

      <DemoSection title="Keycap Sizes & Combinations">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={16} align="center" wrap>
            <Shortcut keys="Cmd+K" />
            <Shortcut keys={["Ctrl", "Shift", "P"]} />
            <Shortcut keys="Alt+Enter" size="sm" />
            <Shortcut keys="Esc" size="sm" />
          </Stack>
        </Stack>
      </DemoSection>

      <DemoSection title="Live Keyboard Listener">
        <Stack orientation="horizontal" gap={12} align="center" wrap>
          <Text variant="body2">Press</Text>
          <Shortcut
            keys="Mod+Shift+K"
            onTrigger={() => {
              setCount((c) => c + 1);
              onAction("Shortcut Mod+Shift+K triggered");
            }}
          />
          <Text variant="body2" muted>
            to increment counter:
          </Text>
          <Badge tone="info">{count} triggers</Badge>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
