# Exports and Stylesheets

`@devstroop/dx-ui` ships compiled ESM JavaScript and TypeScript declarations (`"type": "module"`) targeting React 19 (`react: "^19.0.0"`, `react-dom: "^19.0.0"`) alongside pre-compiled, compressed, Sass-free CSS stylesheets in `dist/`.

## Package entrypoints

Declared in `package.json`:

| Subpath | Target | Purpose |
| :--- | :--- | :--- |
| `@devstroop/dx-ui` | `./dist/index.js` (`./dist/index.d.ts`) | React components, theme helpers, API helpers, and routing helpers (no CSS side-effect imports) |
| `@devstroop/dx-ui/api` | `./dist/api.js` (`./dist/api.d.ts`) | Standalone entrypoint for `fetchJson` and `wsUrlForPath` without pulling in React components |
| `@devstroop/dx-ui/base.css` | `./dist/base.css` | Compiled theme-agnostic base stylesheet (`@layer dx.tokens, dx.base, dx.components, dx.theme, dx.utilities`) + self-hosted `InterVariable.woff2` UI font and `MaterialSymbolsOutlined.woff2` icon font |
| `@devstroop/dx-ui/structure.css` | `./dist/structure.css` | Component layout and structural rules without theme colors or bundled fonts (`@layer dx.tokens, dx.base, dx.components, dx.theme, dx.utilities`) |
| `@devstroop/dx-ui/fonts/*` | `./dist/fonts/*` | Self-hosted variable `.woff2` font files (`InterVariable.woff2`, `RobotoFlex.woff2`, `MaterialSymbolsOutlined.woff2`) |
| `@devstroop/dx-ui/themes/*` | `./dist/themes/*` | Swappable compiled theme stylesheets (`default.css`, `material3.css` with theme-scoped `RobotoFlex.woff2`, `fluent.css`, `zen.css`, `github.css`, `high-contrast.css`) plus composable `wcag.css` AAA overlay in `@layer dx.theme` |
| `@devstroop/dx-ui/utilities.css` | `./dist/utilities.css` | Optional opt-in utility classes (`dx-*` spacing, flex, display) in `@layer dx.utilities` |

## Loading styles in an application

Because `@devstroop/dx-ui` does not auto-import CSS from its JS entrypoint, import `base.css` and your chosen theme stylesheet once in your app entry point:

```ts
import "@devstroop/dx-ui/base.css";
import "@devstroop/dx-ui/themes/default.css"; // or material3.css, fluent.css, zen.css, github.css, high-contrast.css, or your own CSS
```

### Cascade layer order

Every compiled stylesheet declares:

```css
@layer dx.tokens, dx.base, dx.components, dx.theme, dx.utilities;
```

Unlayered styles in consuming applications always take precedence over all five library layers.

## Aliased component exports

Three components are re-exported from `@devstroop/dx-ui` under disambiguated names to avoid collisions with HTML elements or browser APIs:

| Exported name | Source file | Type export |
| :--- | :--- | :--- |
| `FileUpload` | `src/components/forms/Upload.tsx` | `UploadProps` |
| `NavLink` | `src/components/navigation/Link.tsx` | `LinkProps` |
| `NavMenu` | `src/components/navigation/Menu.tsx` | `MenuProps` |

## API helpers (`src/api.ts`)

Re-exported from `@devstroop/dx-ui`:

| Symbol | Signature | Behavior |
| :--- | :--- | :--- |
| `ApiClientOptions` | `{ token?: string }` | Optional bearer token configuration for `fetchJson`. |
| `fetchJson<T>` | `(path: string, init?: RequestInit, opts?: ApiClientOptions) => Promise<T>` | Sets `Accept: application/json`, sets `Content-Type: application/json` when `init.body` is provided, attaches `Authorization: Bearer <token>` when `opts.token` is set, throws `Error` with response body or `HTTP <status>` on non-2xx responses, and parses JSON. |
| `wsUrlForPath` | `(path: string, token?: string) => string` | Builds a `ws://` or `wss://` URL matching `window.location.protocol` and `window.location.host`, appending `?token=...` (or `&token=...`) when `token` is provided. |

## Theme helpers (`src/theme.ts`)

Re-exported from `@devstroop/dx-ui`:

| Symbol | Signature | Behavior |
| :--- | :--- | :--- |
| `UI_THEMES` | `readonly UiThemeMeta[]` | Metadata list for all 6 built-in themes (`id`, `label`, `stylesheet`, `baseStylesheet`, `tokensStylesheet`, `brand`, `brandDark`, `surface`, `surfaceDark`, `radius`). |
| `getThemeMeta` | `(id: string \| null \| undefined) => UiThemeMeta \| undefined` | Looks up a theme's metadata entry by ID. |
| `resolveColorMode` | `(mode: ColorMode) => "light" \| "dark"` | Resolves `"system"` against `matchMedia("(prefers-color-scheme: dark)")`. |
| `setColorMode` | `(mode: ColorMode, target?: HTMLElement, attribute?: string) => void` | Writes raw `data-theme` and resolved `data-resolved-theme` (plus any custom attribute) on the target element. |
| `setContrast` | `(contrast: ContrastMode, target?: HTMLElement) => void` | Sets `data-contrast="high"` (for `wcag.css`) or `data-contrast="normal"`. |
| `setDirection` | `(dir: TextDirection, target?: HTMLElement) => void` | Sets `dir="ltr" \| "rtl"` on the target element (`document.documentElement` by default). |
| `useColorMode` | `(options?: UseColorModeOptions) => UseColorModeResult` | React hook returning `{ mode, resolvedMode, setMode, toggle }`, syncing `data-theme` and reacting to OS `prefers-color-scheme` changes. |

## Routing helpers (`src/routing.ts`)

Re-exported from `@devstroop/dx-ui`:

| Symbol | Signature | Behavior |
| :--- | :--- | :--- |
| `routeFromPathname<T extends string>` | `(pathname: string, routes: Record<string, T>, defaultRoute: T) => T` | Strips trailing slashes (defaulting empty paths to `"/"`) and returns the matched route key or `defaultRoute`. |
| `usePathnameRoute<T extends string>` | `(routes: Record<string, T>, defaultRoute: T, pathFor: (route: T) => string) => [T, (next: T) => void]` | React hook backed by `window.history.pushState` and `popstate` listeners; returns `[route, navigate]`. |
