# Images Components

Media and user avatar components (`src/components/images/`).

## `Avatar`

Displays a user photo, custom content, icon, auto-derived initials, or default fallback person icon, with optional status presence, badge overlay, semantic tone/series color, and keyboard-accessible click support.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `src` | `string` | Image URL. Automatically falls back if the image fails to load. |
| `alt` | `string` | Accessible image alt text (defaults to `name` when provided). |
| `name` | `string` | Full name used to auto-derive first+last initials, accessible `aria-label`, and optional `colorFromName` seed. |
| `initials` | `string` | Explicit fallback monogram (up to 2 uppercase characters). |
| `icon` | `ReactNode` | Fallback icon rendered when `src` is omitted or fails to load. |
| `colorFromName` | `string \| boolean` | Deterministic series palette color from a string seed, or `true` to derive from `name` / `initials` / `alt`. |
| `severity` | `UiSeverity` | Semantic color role using the `.dx-tone--*` engine. |
| `variant` | `UiVariant` | Surface variant when `severity` is set (`"filled" \| "flat" \| "outlined" \| "text"`, default `"filled"`). |
| `shade` | `UiShade` | Intensity shade when `severity` is set (default `"default"`). |
| `status` | `"online" \| "away" \| "busy" \| "offline"` | Presence indicator dot overlaid on the avatar. |
| `onlineText` / `awayText` / `busyText` / `offlineText` | `string` | Custom accessible labels for each presence status. |
| `badge` | `ReactNode` | Overlay badge content rendered in the corner of the avatar. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | Size preset (default `"md"`, or inherited from `AvatarGroup`). |
| `shape` | `"circle" \| "rounded" \| "square"` | Corner geometry (default `"circle"`, or inherited from `AvatarGroup`). |
| `onImageError` | `() => void` | Callback invoked when the `src` image fails to load. |
| `onClick` | `MouseEventHandler<HTMLDivElement>` | Makes the avatar interactive (`role="button"`, `tabIndex={0}`, `Enter`/Space activation). |
| `children` | `ReactNode` | Custom fallback content (takes precedence over `icon` and `initials`). |

## `AvatarGroup`

Renders an overlapping stack of `Avatar` items with shared sizing/shape context and a `+N` surplus indicator.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `max` | `number` | Maximum number of visible avatars before collapsing the remainder into `+N`. |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | Shared size propagated to child avatars and the surplus indicator (default `"md"`). |
| `shape` | `"circle" \| "rounded" \| "square"` | Shared shape propagated to child avatars and the surplus indicator (default `"circle"`). |
| `surplusPopup` | `boolean` | Opens a viewport-clamped portal popup listing hidden avatars when `+N` is clicked (default `true`). |
| `surplusRender` | `(surplus: number, hiddenItems: ReactNode[]) => ReactNode` | Custom renderer for the surplus indicator. |
| `children` | `ReactNode` | **Required.** `Avatar` elements. |

## `Gravatar`

Renders a Gravatar-backed `Avatar` derived from an MD5-hashed email address (extends `Omit<AvatarProps, "initials" | "size">`).

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `email` | `string` | Email address hashed for Gravatar lookup. |
| `fallback` | `string` | Explicit fallback initials when the image is unavailable (otherwise derived from `email`). |
| `defaultImage` | `string` | Gravatar `d=` default image generator (e.g. `"retro"`, `"identicon"`, `"mp"`, `"monsterid"`, `"wavatar"`, `"robohash"`; default `"retro"`). |
| `size` | `AvatarSize \| number` | Named avatar size preset or numeric pixel dimension (default `"md"`). |

## `Image`

Responsive `<img>` wrapper supporting object-fit, rounded corners, and keyboard-accessible click handling (extends standard `ImgHTMLAttributes<HTMLImageElement>`).

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `fit` | `"contain" \| "cover" \| "fill" \| "none" \| "scale-down"` | Maps to `object-fit` (default `"cover"`). |
| `rounded` | `boolean` | Applies `--dx-radius-md` rounding (default `false`). |
| `onClick` | `MouseEventHandler<HTMLImageElement>` | Enables interactive mode (`role="button"`, `tabIndex={0}`, `Enter`/Space keyboard activation). |
