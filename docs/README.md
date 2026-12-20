# @devstroop/devs-ui Documentation

`@devstroop/devs-ui` is a React 19 UI component library built on pure CSS custom properties (`--ui-*`) and semantic `.ui-*` stylesheets. It ships 128 components across 10 categories, 183 design tokens, 6 light/dark themes plus a composable WCAG AAA contrast overlay, and an interactive preview catalog.

This documentation is organized using the [Diátaxis](https://diataxis.fr/) framework so you can jump directly to what you need:

| Quadrant | Oriented toward | Use when you want to… | Start here |
| :--- | :--- | :--- | :--- |
| **Tutorials** | Learning | Follow a hands-on lesson from scratch | [Quickstart](tutorials/quickstart.md) · [Build a CRUD view](tutorials/build-a-crud-view.md) · [Build a Kanban board](tutorials/build-a-kanban-board.md) |
| **How-to guides** | Goals & tasks | Solve a specific integration or styling task | [Theming & dark mode](how-to/theming-and-dark-mode.md) · [Forms & validation](how-to/forms-and-validation.md) · [Data tables & filtering](how-to/data-tables-and-filtering.md) · [Overlays & feedback](how-to/overlays-and-feedback.md) · [Navigation & ToC](how-to/navigation-and-toc.md) · [Preview catalog](how-to/preview-catalog.md) |
| **Reference** | Lookup | Check exact props, `--ui-*` tokens, exports, or scripts | [Exports & stylesheets](reference/exports-and-stylesheets.md) · [Design tokens](reference/tokens.md) · [Scripts & audit](reference/scripts-and-audit.md) · [Components](reference/components/index.md) |
| **Explanation** | Understanding | Learn why the layout, CSS, and token rules work this way | [Token & CSS architecture](explanation/token-and-css-architecture.md) · [Layout & scroll model](explanation/layout-and-scroll-model.md) · [Z-index & overlays](explanation/z-index-and-overlay-stacking.md) · [Component contract](explanation/component-contract-and-passthrough.md) |

## Contributing

Building or updating a component in this repository? Read the [Contributing guide](contributing/index.md) for the component contract, stylesheet rules, and verification checklist.

## Interactive preview

Run the live component catalog locally at any time:

```bash
pnpm dev
```
