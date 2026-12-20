import { useState } from "react";
import { Breadcrumb, Stack, Text, TextBox, VirtualKeyboard } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function VirtualKeyboardPage({ onAction }: { onAction: (msg: string) => void }) {
  const [kbVal, setKbVal] = useState("");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "VirtualKeyboard", icon: "keyboard" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          VirtualKeyboard
        </Text>
      </Stack>
      <DemoSection>
        <Stack gap={12}>
          <TextBox value={kbVal} onChange={setKbVal} placeholder="VirtualKeyboard output…" mono aria-label="VirtualKeyboard output" />
          <VirtualKeyboard
            layout="numeric"
            onKey={(k) => setKbVal((v) => v + k)}
            onBackspace={() => setKbVal((v) => v.slice(0, -1))}
            onEnter={() => onAction(`KB: ${kbVal}`)}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
