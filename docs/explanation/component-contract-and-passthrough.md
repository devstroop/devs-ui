# Component Contract and Composition

Every component in `@devstroop/dx-ui` follows a consistent contract designed to keep composition ergonomic in React 19 and prevent styling leaks between the library and host applications.

## Standard passthrough props

Components accept `className` and `style` (and spread native `HTMLAttributes` onto their root DOM element where appropriate). When a component applies its own `.dx-*` base classes, it concatenates the caller's `className` rather than overwriting it:

```tsx
className={`dx-panel-menu ${className}`.trim()}
```

This guarantees that host apps can attach layout helpers, `data-*` test attributes, or `aria-*` labels without wrapping every component in an extra `<div>`.

## Zero component overrides in `preview/preview.css`

The preview catalog (`preview/`) is treated as a real consumer of `@devstroop/dx-ui`. `preview/preview.css` contains only preview-shell layout styles (such as the catalog header layout and sticky ToC rail)—never `.dx-*` component overrides. If a component looks wrong in the preview, the fix belongs in `src/styles/components/_*.scss` or the token contract (`_tokens-scale.scss`, `_tokens-semantic.scss`, `_default-vars.scss`), not in a preview workaround.

## Coordinated form validation via `TemplateFormContext`

Instead of coupling every input control to a monolithic form library, `@devstroop/dx-ui` separates inputs from validation:

- Inputs (`TextBox`, `DropDown`, `Password`, `DatePicker`, etc.) stay controlled, stateless React primitives (`value` + `onChange`).
- Validator components (`RequiredValidator`, `EmailValidator`, `LengthValidator`, `RegexValidator`, `CompareValidator`, etc.) register themselves with `TemplateForm` through `useTemplateForm()`.
- On form submit, `TemplateForm` marks the form `submitted`, runs all active (`visible !== false`) validators, and invokes either `onValidSubmit` or `onInvalidSubmit`.

This keeps simple inputs lightweight while letting complex forms compose arbitrary combinations of built-in and `CustomValidator` rules.

## Disambiguated root exports

Because `@devstroop/dx-ui` re-exports all components from a single barrel (`src/components/index.ts`), three names are aliased at the package boundary to prevent collisions with native HTML elements or common router primitives:

- `Upload` → exported as `FileUpload`
- `Link` → exported as `NavLink`
- `Menu` → exported as `NavMenu`
