# Fundamentals Components

Primitives for typography, icons, and loading placeholders (`src/components/fundamentals/`).

## `Icon` and `renderIcon`

Renders a Material Symbols Outlined glyph using `--ui-icon-*` tokens.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `name` | `string` | **Required.** Material Symbols ligature name (e.g. `"search"`, `"home"`). |
| `size` | `IconSize` | Named size or numeric pixel value. |
| `variant` | `IconVariant` | Semantic color tone. |
| `color` | `string` | Custom CSS color value. |
| `filled` | `boolean` | Sets `FILL` font variation axis. |
| `weight` | `IconWeight` | Sets `wght` font variation axis. |
| `grade` | `number` | Sets `GRAD` font variation axis. |
| `opticalSize` | `number` | Sets `opsz` font variation axis. |
| `label` | `string` | Accessible `aria-label` (omitting marks the icon decorative). |

`renderIcon(icon, defaults)` accepts either a string icon name or a `ReactNode` and returns a rendered `<Icon />` or the node as-is.

## `SvgIcon` and legacy icon aliases (`Icons.tsx`)

- `SvgIcon`: Lightweight SVG wrapper accepting `size?: number` and standard SVG attributes.
- Named icon components (66 aliases, including `ChevronDown`, `ChevronUp`, `ChevronLeft`, `ChevronRight`, `Menu`, `Close`, `PanelLeft`, `ExternalLink`, `ArrowRight`, `ArrowUpDown`, `Search`, `Filter`, `Plus`, `Trash`, `Pencil`, `Refresh`, `Copy`, `Check`, `Download`, `Upload`, `Sun`, `Moon`, `Settings`, `Shield`, `Lock`, `Terminal`, `Code`, `Bell`, `Folder`, and more) accept `LegacyIconProps`: `size?`, `color?`, `variant?`, `filled?`, `weight?`.

## `Skeleton`

Animated placeholder block for loading states.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `variant` | `SkeletonVariant` | Shape preset (e.g. text, rectangular, circular). |
| `animation` | `SkeletonAnimation` | Pulse, wave, or none. |
| `width` | `number \| string` | Custom width. |
| `height` | `number \| string` | Custom height. |

## `Text`

Polymorphic typography component wired to `--ui-text-*`, `--ui-weight-*`, and `--ui-ink-*` tokens.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `as` | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" \| "p" \| "span" \| "div" \| "small"` | Rendered HTML element. |
| `variant` | `TextStyle` | Typographic scale preset (e.g. `h1`–`h6`, `body1`, `body2`, `caption`, `overline`). |
| `muted` | `boolean` | Uses `--ui-ink-muted`. |
| `mono` | `boolean` | Uses `--ui-mono`. |
| `truncate` | `boolean` | Single-line ellipsis truncation. |
| `nowrap` | `boolean` | Prevents line wrapping. |
| `children` | `ReactNode` | **Required.** Text content. |

## `Highlighter`

Highlights one or more search terms inline inside text using `<mark>`.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `text` | `string` | **Required.** Source string to render. |
| `search` | `string \| string[]` | **Required.** Term or list of terms to highlight. |
| `caseSensitive` | `boolean` | Enables case-sensitive matching (default `false`). |
| `wholeWord` | `boolean` | Matches word boundaries only (default `false`). |
| `highlightClassName` | `string` | Optional extra class on `<mark>` elements. |

## `Shortcut` and `useShortcut`

Renders styled `<kbd>` keycap badges and optionally binds a global `keydown` listener.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `keys` | `string \| string[]` | **Required.** Key combo such as `"Cmd+K"`, `"Mod+Shift+P"`, or `["Ctrl", "S"]`. |
| `size` | `"sm" \| "md"` | Keycap size preset (default `"md"`). |
| `onTrigger` | `(event: KeyboardEvent) => void` | Optional global shortcut handler. |
| `enabled` | `boolean` | Enables or disables the listener (default `true`). |
| `ignoreInputs` | `boolean` | Skips triggers when focus is inside inputs/textareas (default `true`). |
| `preventDefault` | `boolean` | Calls `event.preventDefault()` on match (default `true`). |
