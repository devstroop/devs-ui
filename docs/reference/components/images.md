# Images Components

Media and user avatar components (`src/components/images/`).

## `Avatar`

Displays a user photo, initials, or fallback child content.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `src` | `string` | Image URL. |
| `alt` | `string` | Accessible image alt text. |
| `initials` | `string` | Fallback monogram when `src` is omitted or fails to load. |
| `size` | `AvatarSize` | Preset or numeric size. |
| `shape` | `"circle" \| "square"` | Corner geometry. |
| `children` | `ReactNode` | Custom fallback content. |

## `Gravatar`

Renders a Gravatar-backed avatar derived from an email address.

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `email` | `string` | Email address hashed for Gravatar lookup. |
| `fallback` | `string` | Gravatar default image mode or fallback URL. |

## `Image`

Responsive `<img>` wrapper supporting object-fit and rounded styling (extends standard `ImgHTMLAttributes<HTMLImageElement>`).

| Prop | Type | Notes |
| :--- | :--- | :--- |
| `fit` | `"contain" \| "cover" \| "fill" \| "none" \| "scale-down"` | Maps to `object-fit`. |
| `rounded` | `boolean` | Applies `--ui-radius-md` rounding. |
