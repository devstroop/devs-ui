import { useState } from "react";
import { Breadcrumb, CheckBox, CheckBoxList, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function CheckBoxPage() {
  const [checked, setChecked] = useState(true);
  const [checks, setChecks] = useState<string[]>(["tls"]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "CheckBox", icon: "check_box" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          CheckBox
        </Text>
      </Stack>
      <DemoSection>
        <Stack gap={16}>
          <CheckBox checked={checked} onChange={setChecked} label="Enable QUIC" />
          <CheckBoxList
            orientation="horizontal"
            value={checks}
            onChange={setChecks}
            options={[
              { value: "tls", label: "TLS 1.3" },
              { value: "h2", label: "HTTP/2" },
              { value: "ws", label: "WebSockets" },
            ]}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
