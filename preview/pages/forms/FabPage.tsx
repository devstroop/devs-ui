import {
  Breadcrumb,
  Fab,
  FabMenu,
  Plus,
  Settings,
  Stack,
  Text,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function FabPage({ onAction }: { onAction: (msg: string) => void }) {
  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Forms", icon: "tune" },
              { label: "Fab", icon: "add_circle" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Fab
        </Text>
      </Stack>
      <DemoSection>
        <Stack orientation="horizontal" gap={16} align="center" wrap>
          <Fab icon={<Plus size={16} />} size="sm" onClick={() => onAction("FAB small clicked")} />
          <Fab icon={<Plus size={18} />} onClick={() => onAction("FAB clicked")} />
          <FabMenu
            direction="right"
            items={[
              { key: "cfg", label: "Config", icon: <Settings size={13} />, onClick: () => onAction("FAB Config") },
            ]}
          />
        </Stack>
      </DemoSection>
    </Stack>
  );
}
