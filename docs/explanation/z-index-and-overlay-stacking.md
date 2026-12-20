# Z-Index and Overlay Stacking

Overlay bugs—such as a tooltip hidden behind a modal, or a dropdown clipped by a drawer—almost always come from ad-hoc numeric `z-index` values (`999`, `9999`, `10000`). `@devstroop/devs-ui` replaces ad-hoc numbers with a single 7-tier scale in `src/styles/_tokens-default.scss`.

## The 7-tier stack

| Tier | Token | Value | Components |
| :--- | :--- | :--- | :--- |
| 1 | `--ui-z-sticky` | `20` | Sticky table headers, sticky `Toc`, pinned toolbars |
| 2 | `--ui-z-dropdown` | `60` | `DropDown`, `AutoComplete`, `SplitButton` menus, `ContextMenu` |
| 3 | `--ui-z-drawer` | `80` | `Drawer` slide-over panels |
| 4 | `--ui-z-modal` | `100` | `Dialog`, `ConfirmDialog` |
| 5 | `--ui-z-popover` | `120` | `Popup` interactive popovers |
| 6 | `--ui-z-toast` | `200` | `Notification` toast queue |
| 7 | `--ui-z-tooltip` | `250` | `Tooltip` hover/focus hints |

## Why the tiers are ordered this way

- **Modals above drawers (`100` > `80`)**: A destructive action inside a `Drawer` (for example, clicking "Delete" in an edit drawer) can safely open a `ConfirmDialog` on top of the drawer without z-index conflicts.
- **Popovers above modals (`120` > `100`)**: A `Popup` triggered from inside a `Dialog` remains visible above the modal backdrop.
- **Toasts above modals and popovers (`200` > `120`)**: Background errors or save confirmations from `Notification` stay readable even while a dialog is open.
- **Tooltips on top (`250`)**: Short hover hints from `Tooltip` never get clipped behind dialogs, popovers, or toast banners.
- **Intentional gaps between values**: Leaving numerical headroom (`20`, `60`, `80`, `100`, `120`, `200`, `250`) allows host applications to insert an intermediate layer if needed without renumbering the entire stack.

## Enforcing the scale

`pnpm lint:tokens` rejects any raw numeric `zIndex` inside `src/components/**/*.tsx`. Whenever a component needs layering, it references one of the `--ui-z-*` tokens in CSS or inline style, keeping the stacking hierarchy auditable in one place.
