# Navigation and Table of Contents (`Toc`)

`@devstroop/devs-ui` provides layout-agnostic navigation components—`PanelMenu`, `Tabs`, `Breadcrumb`, and `Toc`—that pair cleanly with `Layout` / `Sidebar` / `Body` or `AppShell`.

## Build a collapsible sidebar with `PanelMenu`

`PanelMenu` renders nested groups and leaf items. Use `activeKey` to highlight the current route and `onSelectItem` to trigger navigation.

```tsx
import { useState } from "react";
import { PanelMenu, type PanelMenuItemData } from "@devstroop/devs-ui";

const MENU_ITEMS: PanelMenuItemData[] = [
  { key: "overview", label: "Overview", icon: "home" },
  {
    key: "group-settings",
    label: "Settings",
    icon: "settings",
    items: [
      { key: "settings/general", label: "General", icon: "tune" },
      { key: "settings/tokens", label: "API Tokens", icon: "key" },
    ],
  },
];

export function SidebarNav() {
  const [activeKey, setActiveKey] = useState("overview");

  return (
    <PanelMenu
      items={MENU_ITEMS}
      activeKey={activeKey}
      defaultExpandedKeys={["group-settings"]}
      onSelectItem={(item) => setActiveKey(item.key)}
    />
  );
}
```

To implement sidebar search (as used in `preview/layouts/MainLayout.tsx`), pass a controlled `expandedKeys` array whenever a search query is active so matching parent groups auto-expand, and pass `undefined` when the query is cleared to return to user-managed expansion.

## Switch views with `Tabs` and show hierarchy with `Breadcrumb`

```tsx
import { useState } from "react";
import { Breadcrumb, Stack, Tabs } from "@devstroop/devs-ui";

export function SectionHeader() {
  const [tab, setTab] = useState("overview");

  return (
    <Stack gap={12}>
      <Breadcrumb
        items={[
          { label: "Workspace", href: "/" },
          { label: "Billing", href: "/billing" },
          { label: "Invoices" },
        ]}
      />
      <Tabs
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "usage", label: "Usage" },
          { id: "invoices", label: "Invoices" },
        ]}
      />
    </Stack>
  );
}
```

## Configure scroll-spy `Toc` inside a custom scroll container

`Toc` tracks heading visibility and highlights the active section as the user scrolls. When your page scrolls inside a container other than `window` (for example, `.ui-body` inside `Layout`), pass its CSS selector to `scrollContainer`.

```tsx
import { Toc, type TocItem } from "@devstroop/devs-ui";

const TOC_ITEMS: TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "installation", label: "Installation" },
  { id: "examples", label: "Examples", level: 2 },
  { id: "api", label: "API" },
];

export function DocPageWithToc() {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "var(--ui-space-6)",
        alignItems: "start",
      }}
    >
      <article style={{ flex: "1 1 320px", minWidth: 0 }}>
        <section id="overview"><h2>Overview</h2></section>
        <section id="installation"><h2>Installation</h2></section>
        <section id="examples"><h3>Examples</h3></section>
        <section id="api"><h2>API</h2></section>
      </article>

      <aside style={{ flex: "0 1 220px", position: "sticky", top: "var(--ui-space-6)" }}>
        <Toc items={TOC_ITEMS} scrollContainer=".ui-body" />
      </aside>
    </div>
  );
}
```

### Preventing ToC scroll drift

- **Match `scrollContainer` to the actual scrolling ancestor**: `Toc` first resolves `navRef.current.closest(scrollContainer)` before falling back to `document.querySelector(scrollContainer)`. If `.ui-body` is the scroll container, pass `scrollContainer=".ui-body"`.
- **Pin sticky offset relative to the scroll container**: When sticky-positioning a `Toc` inside `.ui-body` (which already sits below the fixed 52px header), use `top: var(--ui-space-6)` rather than adding the header height again, and cap height with `max-height: calc(100dvh - 52px - var(--ui-space-6) * 2)`.
- **Inline arrays are safe**: `Toc` keys its scroll-spy effect on item IDs rather than the `items` array reference, so passing a freshly constructed `items` array on re-render will not reset the scroll listener.
