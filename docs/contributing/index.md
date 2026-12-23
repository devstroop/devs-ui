# Contributing to @devstroop/dx-ui

This guide covers the component contract, styling conventions, and verification steps required for changes in `@devstroop/dx-ui`.

## Repository layout

| Path | Contents |
| :--- | :--- |
| `src/styles/_tokens-scale.scss`, `src/styles/_tokens-semantic.scss`, `src/styles/themes/_default-vars.scss` | Single source of truth for all 330 `--dx-*` CSS custom properties (Tier 1 semantic + Tier 2 component tokens, light & dark) |
| `src/styles/_layers.scss` | Fixed CSS cascade layer declaration (`@layer dx.tokens, dx.base, dx.components, dx.theme, dx.utilities;`) |
| `src/styles/mixins/` | Shared Sass mixins (`focus-ring`, `disabled`, `icon-action`, `popover-surface`, `theme`) |
| `src/styles/components/_*.scss` | Modular component stylesheets (27 partials, forwarded via `_index.scss` into `base.scss`) |
| `src/styles/themes/*.scss` | Swappable theme stylesheets (`default`, `material3`, `fluent`, `zen`, `github`, `high-contrast`) plus composable `wcag` AAA overlay in `@layer dx.theme` |
| `src/components/<category>/` | React 19 TypeScript components (`fundamentals`, `layout`, `navigation`, `forms`, `data`, `feedback`, `validators`, `images`, `visualization`, `ai`) |
| `preview/` | Interactive Vite catalog showcasing all components, embedded docs, and live theme switching |
| `scripts/audit-tokens.mjs` | Automated CSS token and inline-style hygiene audit |
| `docs/` | Diátaxis documentation rendered directly inside `preview/` |

## Component contract

Every component in `src/components/` should follow these rules:

1. **Root passthrough**: Accept `className`, `style`, and standard `HTMLAttributes` (or appropriate element attributes) and forward them to the root element.
2. **Stylesheet-first SCSS**: Place all static layout, colors, spacing, borders, hover, and focus-visible rules in the matching `src/styles/components/_<group>.scss` partial inside `@layer dx.components` using `.dx-<component>` BEM classes and modern `@use` / `@forward` (never `@import` or cross-component `@extend`). Reserve inline `style={{}}` strictly for runtime-dynamic values (such as `width`, `height`, `maxHeight`, `paddingLeft`, or chart series colors).
3. **Token discipline**: Use `--dx-*` tokens from the token contract (`src/styles/_tokens-scale.scss`, `src/styles/_tokens-semantic.scss`, `src/styles/themes/_default-vars.scss`) everywhere. Never introduce:
   - Undefined `--dx-*` tokens
   - `var(--dx-..., fallback)` fallbacks inside `src/components/`
   - Raw hex colors (`#...`), `rgb()`, or `rgba()` values
   - Non-token `boxShadow` strings or raw numeric `zIndex` values
4. **Exports**: Re-export new components and their public prop/event types from `src/components/index.ts`.
5. **Preview demo**: Add or update a demo page under `preview/pages/<category>/` using `@devstroop/dx-ui` components directly without custom wrapper overrides.

## Verification checklist

Before committing, run the full check suite and confirm zero violations and zero errors:

```bash
pnpm build:css
pnpm build:js
pnpm lint:tokens
pnpm typecheck
pnpm test
pnpm build:preview
pnpm docs:build
```
