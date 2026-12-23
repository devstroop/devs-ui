# @devstroop/dx-ui

[![CI](https://github.com/devstroop/dx-ui/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/devstroop/dx-ui/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/devstroop/dx-ui/graph/badge.svg?branch=main)](https://codecov.io/gh/devstroop/dx-ui)
[![npm version](https://img.shields.io/npm/v/@devstroop/dx-ui)](https://www.npmjs.com/package/@devstroop/dx-ui)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![react ^19.0.0](https://img.shields.io/badge/react-%5E19.0.0-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)




A token-driven, theme-agnostic React 19 UI component library (`--dx-*` CSS custom properties, `.dx-*` component classes) with zero runtime CSS-in-JS dependencies, **128** components across 10 categories, **330** design tokens, **6** built-in light/dark themes plus a composable WCAG AAA contrast overlay, native RTL via CSS logical properties, and an interactive Vite preview catalog.

## Quick start

Import `@devstroop/dx-ui/base.css` and a theme stylesheet once in your app entry point (`default`, `material3`, `fluent`, `zen`, `github`, `high-contrast`, or your own plain CSS theme—no Sass required). Optionally layer `@devstroop/dx-ui/themes/wcag.css` on top of any theme for composable WCAG AAA high-contrast support:

```tsx
import "@devstroop/dx-ui/base.css";
import "@devstroop/dx-ui/themes/default.css";
import { Body, Button, Card, Header, Layout, Stack, Text } from "@devstroop/dx-ui";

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
              Swap themes by changing a single stylesheet import, scope subtrees with data-dx-theme, or toggle dark mode via data-theme="dark".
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

`@devstroop/dx-ui` exports zero-dependency runtime helpers for color mode (`"light" | "dark" | "system"`), WCAG contrast (`"normal" | "high"`), and text direction (`"ltr" | "rtl"`):

```tsx
import { useEffect } from "react";
import { setContrast, setDirection, useColorMode } from "@devstroop/dx-ui";

function ThemeControls() {
  const { mode, resolvedMode, setMode, toggle } = useColorMode(); // syncs data-theme & prefers-color-scheme

  useEffect(() => {
    setContrast("high");   // activates wcag.css AAA overlay
    setDirection("rtl");    // switches document dir for logical CSS
  }, []);

  return (/* ... */);
}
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
| `pnpm lint:tokens` | Audit all `--dx-*` tokens, theme contracts, and component files for styling violations |

## Documentation

Full documentation follows the [Diátaxis](https://diataxis.fr/) framework and lives in [`docs/`](docs/README.md):

- **Tutorials** — Step-by-step walkthroughs ([Quickstart](docs/tutorials/quickstart.md))
- **How-to guides** — Task-focused recipes for theming, forms, tables, overlays, and navigation
- **Reference** — Design tokens, package exports, scripts, and component APIs
- **Explanation** — Design system architecture, layout/scroll model, and token governance
- **Contributing** — Component contract, SCSS rules, and verification checks ([Contributing](docs/contributing/index.md))

## Browser support

`@devstroop/dx-ui` targets modern evergreen browsers supporting CSS Cascade Layers (`@layer`), `:has()`, container queries (`@container`), `100dvh` (with `100vh` fallback), and `color-mix()` (with solid/RGBA fallbacks):

- **Chrome / Edge**: 111+
- **Firefox**: 121+
- **Safari**: 16.2+

## Community & license

- [Contributing guide](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
- Released under the [MIT License](LICENSE).
