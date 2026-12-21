# @devstroop/devs-ui

A token-driven, theme-agnostic React 19 UI component library (`--ui-*` CSS custom properties, `.ui-*` component classes) with zero runtime CSS-in-JS dependencies, **128** components across 10 categories, **183** design tokens, **6** built-in light/dark themes plus a composable WCAG AAA contrast overlay, native RTL via CSS logical properties, and an interactive Vite preview catalog.

## Quick start

Import `@devstroop/devs-ui/base.css` and a theme stylesheet once in your app entry point (`devstroop`, `material3`, `fluent`, `zen`, `github`, `high-contrast`, or your own plain CSS theme—no Sass required). Optionally layer `@devstroop/devs-ui/themes/wcag.css` on top of any theme for composable WCAG AAA high-contrast support:

```tsx
import "@devstroop/devs-ui/base.css";
import "@devstroop/devs-ui/themes/devstroop.css";
import { Body, Button, Card, Header, Layout, Stack, Text } from "@devstroop/devs-ui";

export function App() {
  return (
    <Layout>
      <Header>
        <Text as="span" variant="h6">My App</Text>
      </Header>
      <Body>
        <Card variant="outlined">
          <Stack gap={12}>
            <Text as="h1" variant="h4">Welcome</Text>
            <Text variant="body2" muted>
              Swap themes by changing a single stylesheet import, scope subtrees with data-ui-theme, or toggle dark mode via data-theme="dark".
            </Text>
            <Button variant="filled" severity="primary">Get started</Button>
          </Stack>
        </Card>
      </Body>
    </Layout>
  );
}
```

### Runtime theming, contrast & RTL helpers

`@devstroop/devs-ui` exports zero-dependency runtime helpers for color mode (`"light" | "dark" | "system"`), WCAG contrast (`"normal" | "high"`), and text direction (`"ltr" | "rtl"`):

```tsx
import { setContrast, setDirection, useColorMode } from "@devstroop/devs-ui";

const [mode, setMode] = useColorMode(); // syncs data-theme & prefers-color-scheme
setContrast("high");                    // activates wcag.css AAA overlay
setDirection("rtl");                    // switches document dir for logical CSS
```

## Scripts

| Command | Purpose |
| :--- | :--- |
| `pnpm dev` | Build CSS and start the interactive component preview & embedded docs (`preview/`) |
| `pnpm build:css` | Compile `src/styles/base.scss` and `src/styles/themes/*.scss` into `dist/` |
| `pnpm build:js` | Emit ESM JavaScript and TypeScript declarations into `dist/` |
| `pnpm watch:css` | Watch SCSS partials and recompile `dist/` on change |
| `pnpm build` | Compile CSS, build JS/declarations, and run `tsc --noEmit` |
| `pnpm build:preview` | Compile CSS and build the production preview catalog & embedded docs |
| `pnpm typecheck` | Run `tsc --noEmit` across `src/` and `preview/` |
| `pnpm test` | Run Vitest unit and component test suites |
| `pnpm test:coverage` | Run Vitest test suites with V8 coverage (`coverage/lcov.info`) |
| `pnpm lint:tokens` | Audit all `--ui-*` tokens, theme contracts, and component files for styling violations |

## Documentation

Full documentation follows the [Diátaxis](https://diataxis.fr/) framework and lives in [`docs/`](docs/README.md):

- **Tutorials** — Step-by-step walkthroughs ([Quickstart](docs/tutorials/quickstart.md))
- **How-to guides** — Task-focused recipes for theming, forms, tables, overlays, and navigation
- **Reference** — Design tokens, package exports, scripts, and component APIs
- **Explanation** — Design system architecture, layout/scroll model, and token governance
- **Contributing** — Component contract, SCSS rules, and verification checks ([Contributing](docs/contributing/index.md))

## Browser support

`@devstroop/devs-ui` targets modern evergreen browsers supporting CSS Cascade Layers (`@layer`), `:has()`, container queries (`@container`), `100dvh` (with `100vh` fallback), and `color-mix()` (with solid/RGBA fallbacks):

- **Chrome / Edge**: 111+
- **Firefox**: 121+
- **Safari**: 16.2+

## Community & license

- [Contributing guide](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
- Released under the [MIT License](LICENSE).
