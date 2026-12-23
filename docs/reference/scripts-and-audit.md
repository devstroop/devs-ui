# Scripts and Token Audit

## Package scripts

Defined in `package.json` (`pnpm@10.24.0`):

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `pnpm dev` | `pnpm build:css && vite --config preview/vite.config.ts` | Build CSS and start the interactive preview catalog with HMR |
| `pnpm preview` | `pnpm build:css && vite --config preview/vite.config.ts` | Alias for `pnpm dev` |
| `pnpm build:css` | `sass --style=compressed --no-source-map src/styles/base.scss:dist/base.css src/styles/entries/structure.scss:dist/structure.css src/styles/entries/reset.scss:dist/reset.css src/styles/entries/fonts.scss:dist/fonts.css src/styles/entries/utilities.scss:dist/utilities.css src/styles/themes:dist/themes && mkdir -p dist/fonts && cp src/assets/fonts/*.woff2 src/assets/fonts/LICENSE-*.txt dist/fonts/` | Compile `base.css`, structure, reset, fonts, utilities, all theme stylesheets, and copy fonts and license files into `dist/` |
| `pnpm build:js` | `tsc -p tsconfig.build.json` | Emit compiled ESM JavaScript and TypeScript `.d.ts` declarations into `dist/` |
| `pnpm watch:css` | `sass --watch --no-source-map src/styles/base.scss:dist/base.css src/styles/entries/structure.scss:dist/structure.css src/styles/entries/reset.scss:dist/reset.css src/styles/entries/fonts.scss:dist/fonts.css src/styles/entries/utilities.scss:dist/utilities.css src/styles/themes:dist/themes` | Watch SCSS partials and recompile `dist/` on change |
| `pnpm build:preview` | `pnpm build:css && vite build --config preview/vite.config.ts` | Compile CSS and build the static preview bundle |
| `pnpm typecheck` | `tsc --noEmit` | Run strict TypeScript type-checking across `src/` and `preview/` |
| `pnpm test` | `vitest run` | Run Vitest unit and component test suites once |
| `pnpm test:watch` | `vitest` | Run Vitest in interactive watch mode |
| `pnpm test:coverage` | `vitest run --coverage` | Run Vitest with V8 code coverage reporting |
| `pnpm build` | `pnpm build:css && pnpm build:js && tsc --noEmit` | Compile CSS and JS, then verify library TypeScript compilation |
| `pnpm lint:tokens` | `node scripts/audit-tokens.mjs` | Run the design-system token, theme contract, and guardrail audit |
| `pnpm docs:build` | `mdbook build` | Build the Diátaxis documentation book into `book/` |
| `pnpm docs:serve` | `mdbook serve --open` | Serve the documentation book locally with live reload |

## Token audit (`scripts/audit-tokens.mjs`)

`pnpm lint:tokens` scans every `.ts`, `.tsx`, `.css`, and `.scss` file under `src/` and `preview/`, checking against all `--dx-*` tokens defined in `src/styles/_tokens-default.scss`. It exits with status `1` if any violation is found.

### Enforced rules

| Rule | Scope | Requirement |
| :--- | :--- | :--- |
| **Undefined tokens** | `src/` and `preview/` (`.ts`, `.tsx`, `.css`, `.scss`) | Every `var(--dx-*)` reference must exist in `src/styles/_tokens-default.scss`. |
| **Unknown theme token declarations** | `src/styles/themes/*.scss` | Every `--dx-*:` declaration in a theme stylesheet must exist in `src/styles/_tokens-default.scss`. |
| **Required theme token contract** | Full themes in `src/styles/themes/*.scss` (excluding `wcag.scss`) | Every full theme must define all 38 required surface, ink, border, brand, status (`info`/`ok`/`warn`/`err`), and 12-color series tokens in both light and dark blocks. |
| **No `var()` fallbacks in components** | `src/components/` | `var(--dx-token, fallback)` is disallowed inside component files because `dist/base.css` provides baseline tokens in `@layer dx.tokens`. |
| **No mixed border shorthands** | `src/components/**/*.tsx` | Do not mix `border:` and `borderLeft`/`borderRight`/`borderTop`/`borderBottom` in the same inline style object. |
| **No hardcoded hex colors** | `src/components/**/*.tsx`, `src/styles/components/**/*.scss` | Hex literals (`#rgb`–`#rrggbbaa`) are forbidden outside the allowlist (`forms/ColorPicker.tsx`). |
| **No hardcoded `rgb()` / `rgba()`** | `src/components/**/*.tsx`, `src/styles/components/**/*.scss` | Use semantic `--dx-*` color tokens instead of raw `rgb()`/`rgba()`. |
| **No hardcoded `boxShadow`** | `src/components/**/*.tsx` | `boxShadow` values must reference `var(--dx-shadow-*)`. |
| **No raw numeric `zIndex`** | `src/components/**/*.tsx`, `src/styles/components/**/*.scss` | Numeric `zIndex` values are forbidden; use `var(--dx-z-*)`. |
