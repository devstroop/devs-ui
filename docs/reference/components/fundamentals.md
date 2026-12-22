# Fundamentals Components

Primitives for typography, icons, loading placeholders, text highlighting, keyboard shortcuts, appearance switching, and responsive media queries (`src/components/fundamentals/`).

## `Icon` and `renderIcon`

Renders a Material Symbols glyph using `--dx-icon-*` tokens. Applies the `notranslate` class automatically so browser translation does not alter ligature names.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `name` | `string` | **Required.** Material Symbols snake_case ligature name (e.g. `"search"`, `"home"`). |
| `size` | `"sm" \| "md" \| "lg" \| number \| string` | Named size tier, numeric pixel value, or CSS font-size string. |
| `variant` | `"inherit" \| "primary" \| "muted" \| "brand" \| "ok" \| "warn" \| "err"` | Semantic color tone (default `"inherit"`). |
| `iconStyle` | `"outlined" \| "rounded" \| "sharp"` | Material Symbols style variant (default `"outlined"`). Only Outlined is bundled; load Rounded or Sharp fonts in the host app to use them (falls back gracefully to Outlined). |
| `color` | `string` | Custom CSS color value. |
| `filled` | `boolean` | Sets `FILL` font variation axis to `1` (default `false`). |
| `weight` | `100 \| 200 \| 300 \| 400 \| 500 \| 600 \| 700` | Sets `wght` font variation axis. |
| `grade` | `number` | Sets `GRAD` font variation axis (`-25` to `200`). |
| `opticalSize` | `number` | Sets `opsz` font variation axis (`20`, `24`, `40`, `48`). |
| `label` | `string` | Accessible `aria-label` (omitting marks the icon decorative with `aria-hidden="true"`). |

`renderIcon(icon, defaults)` accepts either a string icon name or a `ReactNode` and returns a rendered `<Icon />` or the node as-is.

## `Skeleton`

Animated placeholder block for loading states.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `variant` | `"text" \| "circular" \| "rectangular" \| "rounded"` | Shape preset (default `"text"`). |
| `animation` | `"pulse" \| "wave" \| "none"` | Animation style (default `"pulse"`). |
| `width` | `number \| string` | Custom width. |
| `height` | `number \| string` | Custom height. |

## `Text`

Polymorphic typography component wired to `--dx-text-*`, `--dx-weight-*`, and `--dx-ink-*` tokens.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `as` | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" \| "p" \| "span" \| "div" \| "small" \| "a" \| "button" \| "pre"` | Rendered HTML element (defaults to a semantic tag inferred from `variant`). |
| `variant` | `TextStyle` | Typographic scale preset: `display1`–`display6`, `h1`–`h6`, `subtitle1`, `subtitle2`, `body1`, `body2`, `button`, `caption`, `overline` (default `"body1"`). |
| `align` | `"start" \| "center" \| "end" \| "justify" \| "left" \| "right" \| "justifyAll"` | Text alignment. |
| `anchor` | `boolean \| string` | Renders a `#` deep-link anchor using `id`, the provided slug string, or an auto-slugified text value. |
| `anchorAriaLabel` | `string` | Custom accessible label for the deep-link anchor element. |
| `muted` | `boolean` | Uses `--dx-ink-muted` (default `false`). |
| `mono` | `boolean` | Uses `--dx-mono` (default `false`). |
| `truncate` | `boolean` | Single-line ellipsis truncation (default `false`). |
| `nowrap` | `boolean` | Prevents line wrapping (default `false`). |
| `children` | `ReactNode` | **Required.** Text content. |

## `Highlighter`

Highlights one or more search terms inline inside text using `<mark>`.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `text` | `string` | **Required.** Source string to render. |
| `search` | `string \| string[]` | Term or list of terms to highlight. |
| `highlights` | `string[]` | Additional list of terms merged with `search`. |
| `delimiters` | `string \| string[]` | Splits string search terms by one or more delimiter strings (e.g. `" "` or `[",", " "]`). |
| `filterOperator` | `"contains" \| "startsWith" \| "endsWith"` | Match semantics aligned with filter controls (default `"contains"`). |
| `untilNextBoundary` | `boolean` | Extends each match forward through remaining word characters to the next word boundary (default `false`). |
| `caseSensitive` | `boolean` | Enables case-sensitive matching (default `false`). |
| `wholeWord` | `boolean` | Matches Unicode-aware word boundaries only (default `false`). |
| `ignoreDiacritics` | `boolean` | Matches accent-insensitively while preserving original characters (default `false`). |
| `maxMatches` | `number` | Maximum number of highlighted matches. |
| `highlightClassName` | `string` | Optional extra class on `<mark>` elements. |
| `matchStyle` | `CSSProperties` | Custom inline style applied to each `<mark>` element. |
| `matchRender` | `(match: string, index: number) => ReactNode` | Custom renderer replacing the default `<mark>` element. |

## `Shortcut`, `ShortcutLabel`, `ShortcutProvider`, `useShortcut`, and `useShortcutRegistry`

Renders styled `<kbd>` keycap badges, binds global or focus-scoped `keydown` listeners (with key sequences, comma-separated alternatives, non-Latin physical `KeyboardEvent.code` fallback, and modal awareness), and optionally registers active shortcuts in context for cheat-sheets.

| Prop (`Shortcut`) | Type | Notes |
| :--- | :--- | :--- |
| `keys` | `string \| string[]` | **Required.** Key combo (`"Mod+K"`, `["Ctrl", "+"]`), sequence (`"G I"`), or comma-separated alternatives (`"Ctrl+Y, Ctrl+Shift+Z"`). |
| `size` | `"sm" \| "md" \| "lg"` | Keycap size preset (default `"md"`). |
| `onTrigger` | `(event: KeyboardEvent) => void` | Optional shortcut handler. |
| `enabled` | `boolean` | Enables or disables the listener (default `true`). |
| `allowInInputs` | `boolean` | Controls firing inside editable inputs. When omitted (default), uses smart mode: allows modifier chords (`Ctrl`/`Alt`/`Meta`), `Escape`, and `F1`–`F12` while ignoring bare printable keys. |
| `ignoreInputs` | `boolean` | Legacy alias for `allowInInputs` (`true` blocks all shortcuts in inputs; `false` allows all). |
| `preventDefault` | `boolean` | Calls `event.preventDefault()` on match (default `true`). |
| `stopPropagation` | `boolean` | Stops event propagation on match (default `false`). |
| `allowRepeat` | `boolean` | Allows held-key repeat events to fire (default `false`). |
| `applePlatform` | `boolean` | Overrides automatic Apple/macOS symbol formatting (`⌘`, `⌥`, `⇧`, `⌃`). |
| `sequenceTimeout` | `number` | Max milliseconds between keys in a sequence (default `1000`). |
| `target` | `RefObject<HTMLElement \| null>` | Scopes the listener to focus inside the referenced element. |
| `ignoreWhenModalOpen` | `boolean` | Ignores page-level shortcuts while a modal dialog is open (default `true`). |
| `description` | `string` | Human-readable description recorded in `ShortcutProvider`. |
| `group` | `string` | Optional grouping label recorded in `ShortcutProvider`. |
| `sequenceSeparator` | `ReactNode` | Separator rendered between keys in a sequence (default `"then"`). |
| `alternativeSeparator` | `ReactNode` | Separator rendered between alternative bindings (default `"or"`). |
| `children` | `ReactNode` | When provided, renders a focus-scoped container instead of `<kbd>` keycaps. |

- `ShortcutLabel` renders display-only `<kbd>` keycaps (`keys`, `size`, `applePlatform`, `sequenceSeparator`, `alternativeSeparator`) without attaching a listener.
- `useShortcut(keys, onTrigger, options)` attaches a shortcut listener directly from a component or custom hook using the same options as `Shortcut`.
- `ShortcutProvider` wraps a subtree so mounted `Shortcut` / `useShortcut` bindings register automatically; `useShortcutRegistry()` returns the live `readonly ShortcutRegistration[]` list (`id`, `keys`, `description`, `group`, `enabled`, `scoped`).

## `AppearanceToggle`

Toggle button for switching between light and dark color modes. In uncontrolled mode, it syncs across sibling instances and updates `document.documentElement.dataset.theme` via `useColorMode`; in controlled mode (`mode` provided), it leaves DOM updates to the parent and tracks `prefers-color-scheme` live when `mode="system"`.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `mode` | `"light" \| "dark" \| "system"` | Controlled color mode. |
| `defaultMode` | `"light" \| "dark" \| "system"` | Initial color mode when uncontrolled (default `"system"`). |
| `storageKey` | `string` | Optional `localStorage` key for persisting uncontrolled mode. |
| `onModeChange` | `(nextMode: "light" \| "dark") => void` | Fired with the resolved next mode when toggled. |
| `lightIcon` | `string \| ReactNode` | Icon shown in dark mode (default `"light_mode"`). |
| `darkIcon` | `string \| ReactNode` | Icon shown in light mode (default `"dark_mode"`). |
| `lightLabel` | `string` | Accessible/visible label in light mode (default `"Switch to dark mode"`). |
| `darkLabel` | `string` | Accessible/visible label in dark mode (default `"Switch to light mode"`). |
| `showLabel` | `boolean` | Displays the text label beside the icon (default `false`, icon-only). |
| `variant` | `ButtonVariant` | Button surface variant (default `"text"`). |
| `severity` | `UiSeverity` | Semantic color role (default `"base"`). |
| `shade` | `UiShade` | Intensity shade within the severity. |
| `size` | `UiSize` | Button size tier (default `"md"`). |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | Optional click handler invoked after toggling. |

## `MediaQuery` and `useMediaQuery`

Declarative component and SSR-safe hook subscribing to CSS media queries via `window.matchMedia`.

| Prop (`MediaQuery`) | Type | Notes |
| :--- | :--- | :--- |
| `query` | `string` | **Required.** CSS media query string (e.g. `"(max-width: 768px)"`). |
| `onChange` | `(matches: boolean) => void` | Fired on mount and whenever the match state changes. |
| `defaultMatches` | `boolean` | Initial value used during SSR when `window.matchMedia` is unavailable (default `false`). |
| `children` | `ReactNode \| ((matches: boolean) => ReactNode)` | Content rendered when matched, or a render function receiving `matches`. |
| `fallback` | `ReactNode` | Content rendered when unmatched (default `null`; ignored for function children). |

`useMediaQuery(query, defaultMatches = false)` returns the current boolean match state and updates reactively on media query changes.
