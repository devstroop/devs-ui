# Layout Components

Application shells, grids, cards, overlays, drag-and-drop zones, and structural primitives (`src/components/layout/`).

## Application shells

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Layout` | `children` | Root flex/grid shell pairing `Header`, `Sidebar`, and `Body`. |
| `Header` | `children` | Top application bar inside `Layout`. |
| `Sidebar` | `expanded?`, `onExpandedChange?`, `responsive?`, `responsiveMaxWidth?`, `fullHeight?`, `position?`, `width?`, `header?`, `footer?`, `children` | Collapsible navigation rail inside `Layout`. |
| `Body` | `footer?`, `children` | Scrollable main viewport (`.ui-body`) inside `Layout`. |
| `Footer` | `children` | Bottom bar inside `Body` or `AppShell`. |
| `AppShell` | `title`, `subtitle?`, `mark?`, `headerRight?`, `footer?`, `children` | Single-column shell with brand header and centered `.ui-main`. |
| `SidebarShell` | `brandTitle`, `brandSubtitle?`, `mark?`, `groups`, `activeId`, `onSelect`, `sidebarFooter?`, `topbarTitle`, `topbarRight?`, `children` | Pre-wired sidebar workspace shell with grouped navigation. |
| `TraceFooter` | Standard footer props | Monospace trace/status footer bar (`.ui-trace-footer`). |

## Arrangement and containers

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Stack` | `orientation?: "vertical" \| "horizontal"`, `gap?`, `align?: "stretch" \| "start" \| "center" \| "end"`, `justify?: "start" \| "center" \| "end" \| "space-between"`, `wrap?`, `children` | Flex container with consistent spacing. |
| `Row` | `columns?`, `minColumnWidth?`, `gap?`, `children` | Responsive CSS grid row. |
| `Column` | `span?`, `children` | Grid cell spanning `span` columns inside `Row`. |
| `Card` | `title?`, `action?`, `variant?: "filled" \| "flat" \| "outlined" \| "text"`, `padding?: "none" \| "sm" \| "md" \| "lg"`, `visible?`, `ref?`, `children` | Surface container with theme-driven elevation on `filled` (default) and optional header/action slots. |
| `CardGroup` | `responsive?` (default `true`), `visible?`, `ref?`, `children` | Connected flex container joining sibling `Card`s with shared outer radii, variant-aware inner seams, and vertical stacking below `576px`. |
| `Divider` | `orientation?: "horizontal" \| "vertical"` | Hairline separator using `--ui-border-hairline`. |
| `Splitter` | `orientation?: "horizontal" \| "vertical"`, `sizes?: [string, string]`, `minSize?`, `maxSize?`, `height?`, `onResize?`, `first`, `second` | Resizable two-pane split view. |
| `Carousel` | `items: ReactNode[]`, `showDots?` | Slide deck with navigation controls. |
| `Panel` | `header?`, `subtitle?`, `icon?`, `actions?`, `summary?`, `footer?`, `collapsible?`, `collapsed?`, `defaultCollapsed?`, `onCollapsedChange?`, `children` | Structured collapsible section container with header, collapsed summary, and footer slots. |
| `Expander` | `header`, `icon?`, `expanded?`, `defaultExpanded?`, `disabled?`, `onExpandedChange?`, `children` | Standalone accessible disclosure section. |
| `TileLayout` | `items: TileLayoutItem[]`, `columns?`, `rowHeight?`, `gap?`, `reorderable?`, `onReorder?` | Multi-span CSS Grid dashboard layout with optional drag-and-drop tile reordering. |

## Modals and drawers

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Dialog` | `open`, `onClose`, `title`, `subtitle?`, `footer?`, `maxWidth?`, `dismissible?`, `className?`, `style?`, `children` | Modal dialog rendered on `--ui-z-modal` (`100`). |
| `ConfirmDialog` | `open`, `onClose`, `onConfirm`, `title`, `description`, `confirmLabel?`, `cancelLabel?`, `variant?: "primary" \| "danger"`, `busy?`, `className?`, `style?` | Confirmation modal built on `Dialog`. |
| `Drawer` | `open`, `onClose`, `title?`, `side?: "left" \| "right"`, `width?`, `className?`, `style?`, `children` | Slide-over panel rendered on `--ui-z-drawer` (`80`). |

## Drag-and-drop (`DropZone.tsx`)

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `DropZoneContainer<TItem, TZoneValue>` | `data`, `itemSelector(item, zone)`, `renderItem?` / `template?`, `getItemKey?`, `canDrop?(args)`, `itemRender?(args)`, `onDrop?(args)`, `onDragStart?`, `onDragEnd?`, `children?` | Coordinates drag-and-drop items across child `DropZone` columns. |
| `DropZone<TZoneValue>` | `value?`, `tone?: DropZoneTone`, `footer?`, `emptyContent?`, `onDropFiles?(files)`, `children?` | Drop target inside `DropZoneContainer`, or standalone file drop target via `onDropFiles`. |
| `DropZoneItem<TItem, TZoneValue>` | `item`, `zone`, `draggable?`, `attributes?`, `children?` | Low-level draggable item wrapper. |
