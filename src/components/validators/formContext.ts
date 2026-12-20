import { createContext, useContext } from "react";

export type ValidatorFn = () => boolean;

export interface TemplateFormContextValue {
  submitted: boolean;
  validateOnChange: boolean;
  registerValidator: (id: string, fn: ValidatorFn) => () => void;
}

export const TemplateFormContext = createContext<TemplateFormContextValue | null>(null);

export function useTemplateForm() {
  return useContext(TemplateFormContext);
}
