# Layout and Scroll Model

`@devstroop/devs-ui` supports two primary application shells: a document-scrolling single-column shell (`AppShell`) and a fixed-viewport workspace shell (`Layout` + `Header` + `Sidebar` + `Body`). Understanding which element actually scrolls is essential for sticky headers, sidebars, and scroll-spy navigation.

## Why `Layout` scrolls inside `.ui-body`

In `Layout`, the top `Header` and collapsible `Sidebar` stay anchored to the viewport while `Body` (`.ui-body`) owns vertical scrolling. This layout avoids several browser quirks:

- **Independent sidebar and content scrolling**: Long navigation menus in `PanelMenu` can scroll independently without dragging the main workspace out of view.
- **Clean route transitions**: Resetting scroll position on navigation is a single `scrollRoot.scrollTop = 0` on `.ui-body` (as implemented in `preview/layouts/MainLayout.tsx`).
- **Predictable sticky positioning**: Sticky elements inside `Body` (such as `DataGrid` headers or a right-hand `Toc`) stick relative to `.ui-body`'s top edge, not the document's top edge.

## Sticky offsets inside `.ui-body`

Because `.ui-body` already starts below the fixed `Header` (52px in the preview catalog), a sticky element inside `.ui-body` should **not** add the header height to its `top` offset. Adding `52px` twice pushes the sticky rail downward as you scroll and wastes vertical space.

Instead:

- Pin `top` to the content padding (for example, `top: var(--ui-space-6)`).
- Cap `max-height` by subtracting both the header height and vertical padding: `max-height: calc(100dvh - 52px - var(--ui-space-6) * 2)`.

## How `Toc` prevents scroll-spy drift

Scroll-spy drift typically happens for two reasons:

1. **Listening to the wrong scroll container**: If a page scrolls inside `.ui-body` while `Toc` listens to `window`, scroll events never fire and the active heading stays stuck. Passing `scrollContainer=".ui-body"` tells `Toc` to attach its listener to the real scroll root—first resolving `navRef.current?.closest(scrollContainer)` before falling back to `document.querySelector(scrollContainer)`.
2. **Effect churn from inline `items` arrays**: Callers often pass an inline array literal (`items={[...]}`) on every render. If `Toc` depended directly on the `items` reference, every parent re-render would tear down and re-register the scroll listener. `Toc` avoids this by keying its effect on a stable string derived from item IDs (`items.map((i) => i.id).join("\0")`), syncing the active heading on mount, and handling bottom-of-scroll detection so the final section always highlights cleanly.
