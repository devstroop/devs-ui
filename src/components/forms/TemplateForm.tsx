import {
  useCallback,
  useRef,
  useState,
  type FormHTMLAttributes,
  type ReactNode,
} from "react";
import {
  TemplateFormContext,
  useTemplateForm,
  type TemplateFormContextValue,
  type ValidatorEntry,
  type ValidatorRegistration,
} from "../validators/formContext.js";

export { useTemplateForm, type TemplateFormContextValue };

export interface TemplateFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  validateOnChange?: boolean;
  onValidSubmit?: () => void;
  onInvalidSubmit?: (errors: string[]) => void;
  children: ReactNode;
}

export function TemplateForm({
  validateOnChange = false,
  onValidSubmit,
  onInvalidSubmit,
  className = "",
  style,
  children,
  ...rest
}: TemplateFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const validatorsRef = useRef<Map<string, ValidatorEntry>>(new Map());

  const registerValidator = useCallback(
    (
      id: string,
      validator: ValidatorRegistration,
      getMessage?: () => string | null,
    ) => {
      const entry: ValidatorEntry =
        typeof validator === "function" ? { validate: validator, getMessage } : validator;
      validatorsRef.current.set(id, entry);
      return () => {
        validatorsRef.current.delete(id);
      };
    },
    [],
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    let allValid = true;
    const errors: string[] = [];
    for (const entry of validatorsRef.current.values()) {
      if (!entry.validate()) {
        allValid = false;
        const msg = entry.getMessage?.();
        if (msg) errors.push(msg);
      }
    }
    if (allValid) onValidSubmit?.();
    else onInvalidSubmit?.(errors);
  };

  return (
    <TemplateFormContext.Provider value={{ submitted, validateOnChange, registerValidator }}>
      <form
        noValidate
        onSubmit={handleSubmit}
        className={`ui-form ${className}`.trim()}
        style={style}
        {...rest}
      >
        {children}
      </form>
    </TemplateFormContext.Provider>
  );
}
