# Validators Components

Declarative field validators that register automatically with `TemplateForm` via `useTemplateForm()` (`src/components/validators/`).

All validators accept `visible?: boolean` (defaults to `true`; setting `visible={false}` skips both validation and rendering) and pass through standard `HTMLAttributes<HTMLSpanElement>` (`className`, `style`, `id`, etc.).

| Component | Key props | Validates |
| :--- | :--- | :--- |
| `RequiredValidator` | `value: unknown`, `text?`, `visible?` | Rejects `null`, `undefined`, blank strings, and empty arrays. |
| `EmailValidator` | `value: string`, `text?`, `visible?` | Checks standard email syntax. |
| `LengthValidator` | `value: string`, `min?`, `max?`, `text?`, `visible?` | Enforces inclusive string length bounds. |
| `NumericRangeValidator` | `value: number \| null \| undefined`, `min?`, `max?`, `text?`, `visible?` | Enforces inclusive numeric range bounds. |
| `RegexValidator` | `value: string`, `pattern: string \| RegExp`, `text?`, `visible?` | Tests `value` against `pattern`. |
| `CompareValidator<T>` | `value: T`, `compareTo: T`, `operator?: CompareOperator`, `text?`, `visible?` | Compares `value` against `compareTo` (`Equal`, `NotEqual`, `GreaterThan`, `GreaterThanOrEqual`, `LessThan`, `LessThanOrEqual`). |
| `CustomValidator` | `validate: () => boolean`, `text: string`, `visible?` | Runs a custom synchronous predicate. |
| `DataAnnotationValidator` | `value: unknown`, `rules: DataAnnotationRule`, `visible?` | Applies a declarative rule object to `value`. |
