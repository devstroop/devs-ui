# Contributing to `@devstroop/devs-ui`

Thank you for contributing to `@devstroop/devs-ui`. Please review our [Code of Conduct](CODE_OF_CONDUCT.md) before opening an issue or pull request.

## Prerequisites

- Node.js 20+
- `pnpm` (`packageManager` declared in `package.json`)
- Optional: `mdbook` for building documentation locally

## Local development

```bash
pnpm install
pnpm dev
```

## Engineering standards

- **TypeScript strict mode**: Zero `any` types, unused locals, or `@ts-ignore` suppressions.
- **Token-first styling**: Use `--ui-*` CSS custom properties from `src/styles/_tokens-default.scss` and modular SCSS partials under `src/styles/components/` wrapped in `@layer ui.components`. Never hardcode hex/rgba colors or raw numeric `z-index` values in components.
- **Accessibility**: Interactive controls must use semantic HTML elements, proper ARIA attributes, and keyboard navigation.
- **Conventional commits**: Use clear commit prefixes (`feat`, `fix`, `chore`, `docs`, `refactor`).

## Verification before opening a PR

```bash
pnpm build
pnpm lint:tokens
pnpm build:preview
pnpm docs:build
```

For full component conventions and architecture details, see `docs/contributing/index.md`.
