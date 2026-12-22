import {
  forwardRef,
  useCallback,
  useImperativeHandle,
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

export interface TemplateFormInvalidInfo {
  invalidCount: number;
  failedIds: string[];
  errors: string[];
}

export interface TemplateFormHandle {
  validate: () => boolean;
  reset: () => void;
}

export interface TemplateFormProps
  extends Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "onReset"> {
  validateOnChange?: boolean;
  visible?: boolean;
  onValidSubmit?: () => void;
  onInvalidSubmit?: (info: TemplateFormInvalidInfo) => void;
  onReset?: () => void;
  children: ReactNode;
}

export const TemplateForm = forwardRef<TemplateFormHandle, TemplateFormProps>(
  function TemplateForm(
    {
      validateOnChange = false,
      visible = true,
      onValidSubmit,
      onInvalidSubmit,
      onReset,
      className = "",
      style,
      children,
      ...rest
    },
    ref,
  ) {
    const [submitted, setSubmitted] = useState(false);
    const validatorsRef = useRef<Map<string, ValidatorEntry>>(new Map());
    const formRef = useRef<HTMLFormElement>(null);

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

    const runValidation = useCallback(
      (): { valid: boolean; failedIds: string[]; errors: string[] } => {
        setSubmitted(true);
        const failedIds: string[] = [];
        const errors: string[] = [];
        for (const [id, entry] of validatorsRef.current.entries()) {
          if (!entry.validate()) {
            failedIds.push(id);
            const msg = entry.getMessage?.();
            if (msg) errors.push(msg);
          }
        }
        return { valid: failedIds.length === 0, failedIds, errors };
      },
      [],
    );

    const reset = useCallback(() => {
      setSubmitted(false);
      if (formRef.current) {
        formRef.current.reset();
      } else {
        onReset?.();
      }
    }, [onReset]);

    useImperativeHandle(
      ref,
      () => ({
        validate: () => runValidation().valid,
        reset,
      }),
      [runValidation, reset],
    );

    if (!visible) return null;

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      const { valid, failedIds, errors } = runValidation();
      if (!valid) {
        e.preventDefault();
        onInvalidSubmit?.({ invalidCount: failedIds.length, failedIds, errors });
        return;
      }
      if (!rest.action) {
        e.preventDefault();
      }
      onValidSubmit?.();
    };

    return (
      <TemplateFormContext.Provider value={{ submitted, validateOnChange, registerValidator }}>
        <form
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
          onReset={() => {
            setSubmitted(false);
            onReset?.();
          }}
          className={`dx-form ${className}`.trim()}
          style={style}
          {...rest}
        >
          {children}
        </form>
      </TemplateFormContext.Provider>
    );
  },
);

TemplateForm.displayName = "TemplateForm";
