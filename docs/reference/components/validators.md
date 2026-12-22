# Validators Components

Declarative field validators that register automatically with `TemplateForm` via `useTemplateForm()` (`src/components/validators/`).

## Shared Props (`ValidatorBaseProps`)

All 8 validators share a common base (`useFormValidator` / `ValidatorMessage`) and pass through standard `HTMLAttributes<HTMLSpanElement>` (`className`, `style`, `id`, etc.):

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `visible` | `boolean` | `true` | Controls whether the validator participates in validation and rendering. Setting `visible={false}` unregisters the validator from `TemplateForm` so it does not block submission and renders `null`. Setting `visible={true}` still respects `TemplateForm` submit state and `validateOnChange`. |
| `validateOnChange` | `boolean` | `form?.validateOnChange ?? false` | Shows validation errors immediately as values change rather than waiting for form submission. |
| `popup` | `boolean` | `false` | Renders the validation message as a floating callout (`.dx-validator--popup`) anchored to its positioned parent (such as `FormField`). |
| `popupPosition` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Placement of the floating callout and directional arrow when `popup={true}`. |

`TemplateForm` passes the array of failing validator messages to `onInvalidSubmit?: (errors: string[]) => void` (backward-compatible with `() => void` handlers).

## Component Reference

| Component | Key props | Validates |
| :--- | :--- | :--- |
| `RequiredValidator` | `value: unknown`, `defaultValue?`, `text?` | Rejects `null`, `undefined`, `NaN`, invalid `Date`, blank strings, empty arrays, and values matching `defaultValue` (comparing `Date` timestamps and `Object.is`). |
| `LengthValidator` | `value: string \| null \| undefined`, `min?`, `max?`, `allowEmpty?` (default `true`), `text?` | Enforces inclusive string length bounds; safely handles `null`/`undefined`. Set `allowEmpty={false}` to enforce `min` on empty strings. |
| `NumericRangeValidator` | `value: number \| Date \| string \| null \| undefined`, `min?`, `max?`, `allowNull?` (default `true`; note Radzen's `AllowNull` defaults to `false`), `text?` | Enforces inclusive range bounds across numbers, `Date` objects, numeric strings, and ISO date strings. |
| `CompareValidator<T>` | `value: T`, `compareTo: T`, `operator?: CompareOperator`, `text?` | Compares `value` against `compareTo` using camelCase `CompareOperator`: `"equal"`, `"notEqual"`, `"greaterThan"`, `"greaterThanOrEqual"`, `"lessThan"`, `"lessThanOrEqual"`. Supports `Date` equality by timestamp and ordinal string fallback for ordering operators. |
| `RegexValidator` | `value: string \| null \| undefined`, `pattern: string \| RegExp`, `fullMatch?` (default `false`), `text?` | Tests `value` against `pattern`. Empty/`null`/`undefined` values pass. When `fullMatch={true}`, wraps the pattern in `^(?:pattern)$` to require a full-string match. |
| `EmailValidator` | `value: string \| null \| undefined`, `text?` | Delegates to `RegexValidator` to check standard email syntax (allows empty values; pair with `RequiredValidator` when required). |
| `CustomValidator` | `validate: () => boolean`, `text?` (default `"Invalid value"`) | Runs a custom synchronous predicate. |
| `DataAnnotationValidator` | `value: unknown`, `rules: DataAnnotationRule`, `messageSeparator?` (default `" and "`), `text?` | Evaluates all rules on `DataAnnotationRule` (`required`, `minLength`, `maxLength`, `min`, `max`, `pattern`, `email`, `url`, `phone`, `compareTo`, `custom`, plus per-rule `*Message` overrides and global `message`), joining failing messages with `messageSeparator`. |
