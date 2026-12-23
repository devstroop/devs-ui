# Token and CSS Architecture

`@devstroop/dx-ui` deliberately avoids CSS-in-JS runtimes and utility-class generators in favor of plain CSS custom properties (`--dx-*`), CSS Cascade Layers (`@layer`), and modular SCSS partials compiled at build time into zero-Sass plain CSS.

## Why CSS custom properties + `@layer` over CSS-in-JS

1. **Zero-cost theme and dark-mode switching**: Switching between light (`:root`) and dark (`[data-theme="dark"]`) requires setting a single `data-theme` attribute on `<html>` (or any scoped subtree). Switching design systems (e.g. `default`, `material3`, `fluent`, `zen`, `github`, `high-contrast`) simply swaps one thin `<link>` or CSS import (`dist/themes/*.css`).
2. **Decoupled base and theme stylesheets**: Dart Sass compiles `src/styles/base.scss` into `dist/base.css` (theme-agnostic component structure + baseline tokens) and `src/styles/themes/*.scss` into `dist/themes/*.css`. Consumers import compiled plain CSS and never need `sass` installed.
3. **Predictable cascade without `!important`**: Both `base.css` and every theme declare `@layer dx.tokens, dx.base, dx.components, dx.theme, dx.utilities;`. Unlayered CSS written in a consuming app always takes precedence over all five library layers.

## Static SCSS vs. dynamic inline `style`

Components keep all static layout, color, typography, border, and hover rules in modular partials under `src/styles/components/_*.scss` (using shared interaction mixins from `src/styles/mixins/`). Inline `style={{}}` is reserved strictly for values computed at runtime from props or data—such as:

- `DataGrid` column widths and `maxHeight`
- `Chart` SVG bar/slice geometry and series colors
- `ProgressBar` percentage fill widths and custom `height`

Keeping static styles out of JSX prevents accidental style-object recreation on render, keeps `hover`/`focus-visible`/`disabled` pseudo-states in CSS where they belong, and guarantees that consumer `className` overrides work predictably.

## Why `audit-tokens.mjs` enforces strict guardrails

Design systems decay slowly when one-off `#hex` values, raw `rgba()` colors, or `var(--dx-token, #fallback)` shortcuts creep into component files. `pnpm lint:tokens` (`scripts/audit-tokens.mjs`) makes drift impossible to merge by verifying:

- Every `var(--dx-*)` reference across `src/` and `preview/` (`.ts`, `.tsx`, `.css`, `.scss`) exists in the token contract (`src/styles/_tokens-scale.scss`, `src/styles/_tokens-semantic.scss`, `src/styles/themes/_default-vars.scss`).
- Components never hardcode hex colors (except `forms/ColorPicker.tsx`), `rgb()`/`rgba()`, raw `boxShadow` strings, or numeric `zIndex` values.
- Components omit redundant `var()` fallbacks because `dist/base.css` always declares the baseline token contract in `@layer dx.tokens`.
- Mixed `border` + `borderLeft`/`Right`/`Top`/`Bottom` shorthands are caught before React warns about conflicting style keys.
