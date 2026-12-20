import { Breadcrumb, Button, ButtonGroup, Stack, Text } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function ButtonPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Button", icon: "smart_button" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Button
        </Text>
      </Stack>
      <DemoSection>
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8} wrap>
            <Button onClick={() => onAction("Default")}>Default</Button>
            <Button variant="primary" onClick={() => onAction("Primary")}>Primary</Button>
            <Button variant="danger" onClick={() => onAction("Danger")}>Danger</Button>
            <Button size="sm" onClick={() => onAction("Small")}>Small</Button>
            <Button disabled>Disabled</Button>
          </Stack>
          <ButtonGroup>
            <Button onClick={() => onAction("Left")}>Left</Button>
            <Button onClick={() => onAction("Center")}>Center</Button>
            <Button onClick={() => onAction("Right")}>Right</Button>
          </ButtonGroup>
        </Stack>
      </DemoSection>
    </Stack>
  );
}
