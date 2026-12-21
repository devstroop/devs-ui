# Forms and Validation

Use `FormField` for consistent labels, required markers, helper text, and adornments, and pair it with `TemplateForm` plus declarative validator components when you need coordinated submit-time validation.

## Structure fields with `FormField`

`FormField` connects a label to any input control and supports `required`, `helperText`, `error`, and `start`/`end` slots.

```tsx
import { useState } from "react";
import { FormField, TextBox } from "@devstroop/devs-ui";

export function SlugField() {
  const [slug, setSlug] = useState("");
  const invalid = slug.length > 0 && !/^[a-z0-9-]+$/.test(slug);

  return (
    <FormField
      label="Project slug"
      htmlFor="project-slug"
      required
      helperText="Lowercase letters, numbers, and hyphens only."
      error={invalid ? "Use only lowercase letters, numbers, and hyphens." : undefined}
    >
      <TextBox
        id="project-slug"
        value={slug}
        onChange={setSlug}
        placeholder="my-service"
      />
    </FormField>
  );
}
```

## Coordinate validation with `TemplateForm`

Wrap your fields in `TemplateForm` and place validator components next to the inputs they check. Each validator registers itself with `TemplateFormContext`; on submit, `TemplateForm` calls `onValidSubmit` only if every registered validator passes, and `onInvalidSubmit` otherwise.

```tsx
import { useState } from "react";
import {
  Button,
  CompareValidator,
  EmailValidator,
  FormField,
  LengthValidator,
  Password,
  RegexValidator,
  RequiredValidator,
  Stack,
  TemplateForm,
  TextBox,
} from "@devstroop/devs-ui";

export function SignupForm({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  return (
    <TemplateForm
      onValidSubmit={onSuccess}
      onInvalidSubmit={() => {
        // Optional hook for analytics or focusing the first error
      }}
    >
      <Stack gap={16}>
        <FormField label="Username" htmlFor="signup-user" required>
          <TextBox id="signup-user" value={username} onChange={setUsername} />
          <RequiredValidator value={username} text="Username is required." />
          <LengthValidator value={username} min={3} max={24} text="Must be 3–24 characters." />
          <RegexValidator
            value={username}
            pattern={/^[a-zA-Z0-9_]+$/}
            text="Letters, numbers, and underscores only."
          />
        </FormField>

        <FormField label="Work email" htmlFor="signup-email" required>
          <TextBox id="signup-email" value={email} onChange={setEmail} />
          <RequiredValidator value={email} text="Email is required." />
          <EmailValidator value={email} text="Enter a valid email address." />
        </FormField>

        <FormField label="Password" htmlFor="signup-pass" required>
          <Password id="signup-pass" value={password} onChange={setPassword} />
          <RequiredValidator value={password} text="Password is required." />
          <LengthValidator value={password} min={8} text="At least 8 characters." />
        </FormField>

        <FormField label="Confirm password" htmlFor="signup-confirm" required>
          <Password id="signup-confirm" value={confirm} onChange={setConfirm} />
          <CompareValidator
            value={confirm}
            compareTo={password}
            text="Passwords do not match."
          />
        </FormField>

        <div>
          <Button type="submit" variant="filled" severity="primary">
            Create account
          </Button>
        </div>
      </Stack>
    </TemplateForm>
  );
}
```

## Available validator components

| Component | Validates |
| :--- | :--- |
| `RequiredValidator` | Non-empty string, array, or defined value |
| `EmailValidator` | Email address format |
| `LengthValidator` | Minimum and/or maximum string length |
| `NumericRangeValidator` | Numeric bounds (`min` / `max`) |
| `RegexValidator` | Custom `string \| RegExp` pattern |
| `CompareValidator` | Equality or comparison against another field value |
| `CustomValidator` | Arbitrary synchronous predicate function |
| `DataAnnotationValidator` | Declarative schema/rule set for a model object |

## Control validator visibility

By default, validators stay hidden until the form is submitted (`submitted === true` inside `TemplateForm`). Pass `visible={false}` to disable a conditional validator (for example, when a field is hidden or optional based on another toggle):

```tsx
<RequiredValidator
  value={vatNumber}
  visible={isBusinessAccount}
  text="VAT number is required for business accounts."
/>
```
