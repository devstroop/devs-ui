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
  type ValidatorFn,
} from "../validators/formContext.js";

export { useTemplateForm, type TemplateFormContextValue };

export interface TemplateFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  validateOnChange?: boolean;
  onValidSubmit?: () => void;
  onInvalidSubmit?: () => void;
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
  const validatorsRef = useRef<Map<string, ValidatorFn>>(new Map());

  const registerValidator = useCallback((id: string, fn: ValidatorFn) => {
    validatorsRef.current.set(id, fn);
    return () => {
      validatorsRef.current.delete(id);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    let allValid = true;
    for (const fn of validatorsRef.current.values()) {
      if (!fn()) allValid = false;
    }
    if (allValid) onValidSubmit?.();
    else onInvalidSubmit?.();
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
