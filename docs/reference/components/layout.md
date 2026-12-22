# Layout Components

Application shells, grids, cards, overlays, drag-and-drop zones, and structural primitives (`src/components/layout/`).

## Application shells

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Layout` | `children` | Root grid shell pairing `Header`, `Sidebar`, `Body`, and `Footer`. |
| `Header` | `children` | Top application bar inside `Layout`. |
| `Sidebar` | `expanded?`, `onExpandedChange?`, `responsive?`, `responsiveMaxWidth?`, `fullHeight?`, `position?: "start" \| "end" \| "left" \| "right"`, `mode?: "push" \| "overlay" \| "icon-rail"`, `width?`, `collapsedWidth?`, `showBackdrop?`, `closeOnBackdropClick?`, `closeOnEsc?`, `header?`, `footer?`, `children` | Collapsible navigation sidebar inside `Layout` supporting push, overlay (with backdrop/Escape dismiss), and icon-rail modes. |
| `SidebarToggle` | `icon?`, `ariaLabel?`, `expanded?`, `controls?`, `size?: "sm" \| "md" \| "lg"`, `visible?`, `onClick?` | Dedicated header toggle button for expanding/collapsing a `Sidebar`. |
| `Body` | `footer?`, `children` | Scrollable main viewport (`.dx-body`) inside `Layout`. |
| `Footer` | `children` | Bottom bar inside `Body` or `AppShell`. |
| `AppShell` | `title`, `subtitle?`, `mark?`, `headerRight?`, `footer?`, `children` | Single-column shell with brand header and centered `.dx-main`. |
| `SidebarShell` | `brandTitle`, `brandSubtitle?`, `mark?`, `groups`, `activeId`, `onSelect`, `sidebarFooter?`, `topbarTitle`, `topbarRight?`, `children` | Pre-wired sidebar workspace shell with grouped navigation. |
| `TraceFooter` | Standard footer props | Monospace trace/status footer bar (`.dx-trace-footer`). |

## Arrangement and containers

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Stack` | `orientation?: "vertical" \| "horizontal"`, `reverse?`, `gap?: number \| string`, `align?: "stretch" \| "start" \| "center" \| "end" \| "baseline"`, `justify?: "start" \| "center" \| "end" \| "space-between" \| "space-around" \| "space-evenly"`, `wrap?: boolean \| "nowrap" \| "wrap" \| "wrap-reverse"`, `children` | Flex container with consistent spacing. |
| `Row` | `columns?`, `minColumnWidth?`, `gap?`, `children` | Responsive CSS grid row. |
| `Column` | `span?`, `offset?`, `order?: number \| "first" \| "last"` (plus responsive `XS`–`XX` variants), `children` | Grid cell spanning `span` columns inside `Row`. |
| `Card` | `title?`, `action?`, `variant?: "filled" \| "flat" \| "outlined" \| "text"`, `padding?: "none" \| "sm" \| "md" \| "lg"`, `visible?`, `ref?`, `children` | Surface container with theme-driven elevation on `filled` (default) and optional header/action slots. |
| `CardGroup` | `responsive?` (default `true`), `visible?`, `ref?`, `children` | Connected flex container joining sibling `Card`s with shared outer radii, variant-aware inner seams, and vertical stacking below `576px`. |
| `Divider` | `orientation?: "horizontal" \| "vertical"`, `text?`, `icon?`, `alignment?`, `lineType?`, `inset?: boolean \| number \| string`, `gap?: number \| string`, `thickness?`, `color?`, `children?` | Hairline separator with optional label/icon/children content using `--dx-border-hairline`. |
| `Splitter` | `orientation?: "horizontal" \| "vertical"`, `sizes?: [string, string]`, `panes?` (`min?`/`max?` accept `%` numbers or `"px"`/`"%"` strings), `minSize?`, `maxSize?`, `height?`, `collapsible?`, `onResize?`, `onPaneResize?`, `onPaneCollapse?`, `first`, `second` | Resizable multi-pane split view with keyboard resize and double-click reset. |
| `Carousel` | `items: ReactNode[]`, `itemsPerPage?`, `allowNavigation?`, `showDots?`, `pagerOverlay?`, `pagerPosition?`, `selectedIndex?`, `defaultIndex?`, `onSelectedIndexChange?`, `auto?`, `interval?`, `allowScroll?`, `animationDuration?`, `prevIcon?`, `nextIcon?`, `prevText?`, `nextText?`, `buttonVariant?`, `buttonSize?` | Animated slide deck with swipe/wheel scrolling and customizable navigation controls. |
| `Panel` | `header?`, `subtitle?`, `icon?`, `iconColor?`, `actions?`, `summary?`, `footer?`, `collapsible?`, `collapsed?`, `defaultCollapsed?`, `collapseTitle?`, `expandTitle?`, `onCollapsedChange?`, `children` | Structured collapsible section container with header, collapsed summary, and footer slots. |
| `Expander` | `header`, `icon?`, `expanded?`, `defaultExpanded?`, `disabled?`, `onExpandedChange?`, `children` | Standalone accessible disclosure section. |
| `TileLayout` | `items: TileLayoutItem[]`, `columns?`, `rows?`, `rowHeight?`, `gap?`, `editMode?`, `allowMove?`, `allowResize?`, `allowOverlap?`, `showGrid?`, `onChange?`, `reorderable?`, `onReorder?` | 2D CSS Grid dashboard layout with explicit `col`/`row` placement, pointer/keyboard resizing, collision-checked edit mode, gridline overlay, and tile `icon`/`headerTemplate` slots. |

## Modals and drawers

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Dialog` | `open`, `onClose`, `title?`, `subtitle?`, `icon?`, `iconColor?`, `footer?`, `width?`, `height?`, `maxWidth?`, `left?`, `top?`, `bottom?`, `showTitle?`, `showClose?`, `showMask?`, `dismissible?`, `closeOnOverlayClick?`, `closeOnEsc?`, `canClose?`, `autoFocusFirstElement?`, `draggable?`, `onDrag?`, `resizable?`, `minWidth?`, `minHeight?`, `onResize?`, `role?`, `active?`, `wrapperClassName?`, `contentClassName?`, `className?`, `style?`, `children` | Portal-mounted modal dialog (`--dx-z-modal`) with focus trap, granular dismiss flags, async `canClose` guard, optional drag-by-header, and corner resize handle. |
| `ConfirmDialog` | `open`, `onClose`, `onConfirm`, `title`, `description`, `icon?`, `confirmLabel?`, `cancelLabel?`, `severity?`, `busy?`, `showClose?`, `closeOnOverlayClick?`, `closeOnEsc?`, `canClose?` | Alert-role confirmation modal built on `Dialog`. |
| `AlertDialog` | `open`, `onClose`, `title`, `description`, `icon?`, `okLabel?`, `severity?`, `showClose?`, `closeOnOverlayClick?`, `closeOnEsc?`, `canClose?` | Single-action alert modal built on `Dialog` (`role="alertdialog"`). |
| `DialogProvider` / `useDialog` | `open()`, `confirm()`, `alert()`, `openSide()`, `closeSide()`, `close()`, `closeAll()` | Imperative promise-based modal and side-dialog manager with stacked focus handling. |
| `Drawer` | `open`, `onClose`, `title?`, `side?: "left" \| "right" \| "top" \| "bottom"`, `width?`, `height?`, `showTitle?`, `showClose?`, `showMask?`, `dismissible?`, `closeOnOverlayClick?`, `closeOnEsc?`, `canClose?`, `autoFocusFirstElement?`, `resizable?`, `minWidth?`, `minHeight?`, `onResize?`, `active?`, `footer?`, `children` | Slide-over panel (`--dx-z-drawer`) supporting all four edges, pointer/keyboard edge resizing, and non-modal (`showMask={false}`) mode. |

## Drag-and-drop (`DropZone.tsx`)

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `DropZoneContainer<TItem, TZoneValue>` | `data`, `itemSelector(item, zone)`, `renderItem?` / `template?`, `getItemKey?`, `canDrop?(args)`, `itemRender?(args)`, `onDrop?(args)`, `onDragStart?`, `onDragEnd?`, `children?` | Coordinates drag-and-drop items across child `DropZone` columns. |
| `DropZone<TZoneValue>` | `value?`, `tone?: DropZoneTone`, `footer?`, `emptyContent?`, `onDropFiles?(files)`, `children?` | Drop target inside `DropZoneContainer`, or standalone file drop target via `onDropFiles`. |
| `DropZoneItem<TItem, TZoneValue>` | `item`, `zone`, `draggable?`, `attributes?`, `children?` | Low-level draggable item wrapper. |
