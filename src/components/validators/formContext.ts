import { createContext, useContext } from "react";

export type ValidatorFn = () => boolean;

export interface ValidatorEntry {
  validate: ValidatorFn;
  getMessage?: () => string | null;
}

export type ValidatorRegistration = ValidatorFn | ValidatorEntry;

export interface TemplateFormContextValue {
  submitted: boolean;
  validateOnChange: boolean;
  registerValidator: (
    id: string,
    validator: ValidatorRegistration,
    getMessage?: () => string | null,
  ) => () => void;
}

export const TemplateFormContext = createContext<TemplateFormContextValue | null>(null);

export function useTemplateForm() {
  return useContext(TemplateFormContext);
}
