import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Stack,
  Tabs,
  Text,
  type TabOption,
  type TabPosition,
  type TabsOverflow,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const POSITIONS: TabPosition[] = [
  "top",
  "top-right",
  "bottom",
  "bottom-right",
  "left",
  "right",
];

const OVERFLOW_MODES: TabsOverflow[] = ["default", "wrap", "scroll", "collapse"];

const MANY_TABS: TabOption[] = Array.from({ length: 12 }, (_, i) => ({
  id: `tab-${i + 1}`,
  label: `Tab ${i + 1}`,
  content: <Text variant="body2">Content for Tab {i + 1}.</Text>,
}));

export function TabsPage({ onAction }: { onAction: (msg: string) => void }) {
  const [pos, setPos] = useState<TabPosition>("top");
  const [posTab, setPosTab] = useState("overview");

  const [renderTab, setRenderTab] = useState("r1");
  const [renderMode, setRenderMode] = useState<"lazy" | "keepMounted">("keepMounted");

  const [overflowMode, setOverflowMode] = useState<TabsOverflow>("collapse");
  const [overflowTab, setOverflowTab] = useState("tab-1");

  const [allowSwitch, setAllowSwitch] = useState(false);
  const [guardedTab, setGuardedTab] = useState("g1");

  const [closableTab, setClosableTab] = useState("t1");
  const [closableTabs, setClosableTabs] = useState<TabOption[]>([
    { id: "t1", label: "Overview", icon: "dashboard", content: "Overview panel." },
    { id: "t2", label: "Routes", icon: "alt_route", badge: <Badge severity="info">4</Badge>, content: "Routes panel." },
    { id: "t3", label: "Logs", icon: "terminal", content: "Logs panel." },
    { id: "t4", label: "Metrics", icon: "monitoring", content: "Metrics panel." },
  ]);

  const [reorderTab, setReorderTab] = useState("d1");
  const [reorderTabs, setReorderTabs] = useState<TabOption[]>([
    { id: "d1", label: "First", icon: "looks_one" },
    { id: "d2", label: "Second", icon: "looks_two" },
    { id: "d3", label: "Third", icon: "looks_3" },
    { id: "d4", label: "Fourth", icon: "looks_4" },
  ]);

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Navigation", icon: "alt_route" },
            { label: "Tabs", icon: "tab" },
          ]}
        />
        <Text as="h1" variant="h2">
          Tabs
        </Text>
      </Stack>

      <DemoSection title="Tabs Position (All 6 Alignments)">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={6} wrap>
            {POSITIONS.map((p) => (
              <Button
                key={p}
                size="sm"
                variant={pos === p ? "filled" : "outlined"}
                severity={pos === p ? "primary" : undefined}
                onClick={() => setPos(p)}
              >
                {p}
              </Button>
            ))}
          </Stack>
          <Tabs
            tabPosition={pos}
            activeId={posTab}
            onChange={(id) => {
              setPosTab(id);
              onAction(`Position Tab: ${id}`);
            }}
            tabs={[
              { id: "overview", label: "Overview", icon: "dashboard", content: <Text variant="body2">Overview content ({pos}).</Text> },
              { id: "routes", label: "Routes", icon: "alt_route", badge: <Badge severity="info">3</Badge>, content: <Text variant="body2">Routes configuration ({pos}).</Text> },
              { id: "logs", label: "Logs", icon: "terminal", content: <Text variant="body2">Live tail logs ({pos}).</Text> },
            ]}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Render Mode (Lazy vs KeepMounted)">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8}>
            <Button
              size="sm"
              variant={renderMode === "lazy" ? "filled" : "outlined"}
              severity={renderMode === "lazy" ? "primary" : undefined}
              onClick={() => setRenderMode("lazy")}
            >
              lazy (Server)
            </Button>
            <Button
              size="sm"
              variant={renderMode === "keepMounted" ? "filled" : "outlined"}
              severity={renderMode === "keepMounted" ? "primary" : undefined}
              onClick={() => setRenderMode("keepMounted")}
            >
              keepMounted (Client)
            </Button>
          </Stack>
          <Tabs
            renderMode={renderMode}
            activeId={renderTab}
            onChange={setRenderTab}
            tabs={[
              { id: "r1", label: "Orders", icon: "shopping_cart", content: <Text variant="body2">Orders panel ({renderMode}).</Text> },
              { id: "r2", label: "Employees", icon: "badge", content: <Text variant="body2">Employees panel ({renderMode}).</Text> },
              { id: "r3", label: "Customers", icon: "groups", content: <Text variant="body2">Customers panel ({renderMode}).</Text> },
            ]}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Overflow Modes (Default, Wrap, Scroll, Collapse)">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={6} wrap>
            {OVERFLOW_MODES.map((m) => (
              <Button
                key={m}
                size="sm"
                variant={overflowMode === m ? "filled" : "outlined"}
                severity={overflowMode === m ? "primary" : undefined}
                onClick={() => setOverflowMode(m)}
              >
                {m}
              </Button>
            ))}
          </Stack>
          <Tabs
            overflow={overflowMode}
            maxVisibleTabs={overflowMode === "collapse" ? 5 : undefined}
            tabs={MANY_TABS}
            activeId={overflowTab}
            onChange={(id) => {
              setOverflowTab(id);
              onAction(`Overflow Tab: ${id}`);
            }}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Prevent Tab Change (Async canChange)">
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8} align="center">
            <Button
              size="sm"
              variant={allowSwitch ? "filled" : "outlined"}
              severity={allowSwitch ? "primary" : undefined}
              onClick={() => setAllowSwitch((v) => !v)}
            >
              {allowSwitch ? "Switching Allowed" : "Switching Blocked"}
            </Button>
            <Text variant="body2" muted>
              Toggle to test async canChange guard.
            </Text>
          </Stack>
          <Tabs
            activeId={guardedTab}
            onChange={setGuardedTab}
            canChange={async (nextId) => {
              if (!allowSwitch) {
                onAction(`Blocked switch to ${nextId}`);
                return false;
              }
              onAction(`Allowed switch to ${nextId}`);
              return true;
            }}
            tabs={[
              { id: "g1", label: "Draft", content: <Text variant="body2">Unsaved draft content.</Text> },
              { id: "g2", label: "Preview", content: <Text variant="body2">Preview content.</Text> },
              { id: "g3", label: "Publish", content: <Text variant="body2">Publish settings.</Text> },
            ]}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Closable Tabs (Click or Delete Key)">
        <Stack gap={12}>
          <Tabs
            closable
            tabs={closableTabs}
            activeId={closableTab}
            onChange={(id) => {
              setClosableTab(id);
              onAction(`Selected: ${id}`);
            }}
            onCloseTab={(id) => {
              setClosableTabs((prev) => {
                const idx = prev.findIndex((t) => t.id === id);
                const next = prev.filter((t) => t.id !== id);
                if (closableTab === id && next.length > 0) {
                  setClosableTab(next[Math.min(idx, next.length - 1)].id);
                }
                return next;
              });
              onAction(`Closed: ${id}`);
            }}
          />
        </Stack>
      </DemoSection>

      <DemoSection title="Drag-and-Drop Reorder (or Alt + Arrow Keys)">
        <Tabs
          allowReorder
          tabs={reorderTabs}
          activeId={reorderTab}
          onChange={setReorderTab}
          onReorder={(next) => {
            setReorderTabs(next);
            onAction(`Reordered: ${next.map((t) => t.label).join(", ")}`);
          }}
        />
      </DemoSection>
    </Stack>
  );
}
