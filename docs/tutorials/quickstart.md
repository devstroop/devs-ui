# Quickstart

In this tutorial you will install `@devstroop/devs-ui`, render a full-viewport application shell with a collapsible sidebar, and toggle between light and dark themes.

## Prerequisites

- React `^19.0.0` and React DOM `^19.0.0`
- A bundler that supports CSS imports (such as Vite)

## 1. Import styles and components

Import `@devstroop/devs-ui/base.css` and a theme stylesheet once in your app entry point (`devstroop`, `material3`, `fluent`, `zen`, `github`, `high-contrast`, or your own custom plain-CSS theme). Component imports from `@devstroop/devs-ui` do not auto-import CSS, keeping styling cleanly decoupled from JS.

```tsx
import "@devstroop/devs-ui/base.css";
import "@devstroop/devs-ui/themes/devstroop.css";
```

## 2. Build a layout shell

Create a root component using `Layout`, `Header`, `Sidebar`, `Body`, and `Footer`:

```tsx
import { useState } from "react";
import {
  Body,
  Button,
  Card,
  Footer,
  Header,
  Icon,
  Layout,
  PanelMenu,
  Sidebar,
  Stack,
  Text,
  ToggleButton,
  type PanelMenuItemData,
} from "@devstroop/devs-ui";

const NAV_ITEMS: PanelMenuItemData[] = [
  { key: "overview", label: "Overview", icon: "dashboard" },
  { key: "settings", label: "Settings", icon: "settings" },
];

export function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeKey, setActiveKey] = useState("overview");
  const [dark, setDark] = useState(false);

  const toggleTheme = (next: boolean) => {
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
  };

  return (
    <Layout>
      <Header>
        <Stack orientation="horizontal" align="center" gap={12}>
          <Button
            size="sm"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label="Toggle navigation"
          >
            <Icon name="menu" size={16} />
          </Button>
          <Text as="span" variant="h6">Acme Console</Text>
        </Stack>

        <ToggleButton
          pressed={dark}
          onPressedChange={toggleTheme}
          aria-label="Toggle dark mode"
        >
          <Icon name={dark ? "light_mode" : "dark_mode"} size={16} />
        </ToggleButton>
      </Header>

      <Sidebar
        expanded={sidebarOpen}
        onExpandedChange={setSidebarOpen}
        width={240}
      >
        <PanelMenu
          items={NAV_ITEMS}
          activeKey={activeKey}
          onSelectItem={(item) => setActiveKey(item.key)}
        />
      </Sidebar>

      <Body
        footer={
          <Footer>
            <span>Acme Console</span>
            <span>Built with @devstroop/devs-ui</span>
          </Footer>
        }
      >
        <Card variant="outlined">
          <Stack gap={8}>
            <Text as="h1" variant="h4">
              {activeKey === "overview" ? "Overview" : "Settings"}
            </Text>
            <Text variant="body2" muted>
              The Body slot owns vertical scrolling while the Header and Sidebar stay fixed.
            </Text>
          </Stack>
        </Card>
      </Body>
    </Layout>
  );
}
```

## 3. Run the local preview catalog

To explore all 128 components interactively in this repository:

```bash
pnpm install
pnpm dev
```

Vite opens the preview catalog where you can test every component in both light and dark modes.
