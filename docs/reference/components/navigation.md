# Navigation Components

Menus, breadcrumbs, tabs, accordions, wizards, and scroll-spy tables of contents (`src/components/navigation/`).

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `PanelMenu` | `items: PanelMenuItemData[]`, `activeKey?`, `multiple?`, `defaultExpandedKeys?`, `expandedKeys?`, `onExpandedKeysChange?`, `onSelectItem?` | Collapsible multi-level sidebar menu. |
| `PanelMenuItem` | `item`, `depth?`, `activeKey?`, `expandedKeys`, `onToggle`, `onSelect?` | Recursive item renderer used by `PanelMenu`. |
| `NavMenu` (`Menu.tsx`) | `items: MenuItemData[]`, `activeKey?`, `orientation?: "horizontal" \| "vertical"`, `onSelectItem?` | Top-bar or vertical navigation menu. |
| `MenuItem` | `item`, `active?`, `onSelect?` | Individual item inside `NavMenu`. |
| `ProfileMenu` | `name`, `subtitle?`, `avatarSrc?`, `initials?`, `items: ProfileMenuItem[]` | User avatar trigger with dropdown account actions. |
| `ContextMenu` | `items: ContextMenuItem[]`, `disabled?`, `children` | Right-click contextual menu. |
| `Breadcrumb` | `items: BreadcrumbItem[]`, `separator?` | Hierarchical path trail with `aria-current="page"` on the final item. |
| `NavLink` (`Link.tsx`) | `icon?`, `external?`, `underline?: "always" \| "hover" \| "none"`, `disabled?`, `children` | Styled anchor element. |
| `Tabs` | `tabs: TabOption[]`, `activeId`, `onChange(id)` | Segmented view switcher. |
| `Accordion` | `items: AccordionItem[]`, `multiple?`, `defaultExpandedIds?`, `expandedIds?`, `onExpandedChange?` | Collapsible content sections. |
| `Steps` | `steps: StepItem[]`, `activeIndex?`, `defaultIndex?`, `onChange?`, `showControls?`, `nextLabel?`, `prevLabel?`, `finishLabel?`, `onFinish?` | Multi-step workflow/wizard bar. |
| `Toc` | `items: TocItem[]`, `activeId?`, `orientation?: "vertical" \| "horizontal"`, `scrollContainer?`, `onSelectItem?` | Scroll-spy table of contents; resolves `scrollContainer` via closest ancestor before `document.querySelector`. |
