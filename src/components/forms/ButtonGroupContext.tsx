import { createContext, useContext } from "react";
import type { UiSeverity, UiShade, UiSize, UiVariant } from "../../types.js";

export interface ButtonGroupContextValue {
  variant?: UiVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  size?: UiSize;
  disabled?: boolean;
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);

export function useButtonGroup(): ButtonGroupContextValue | null {
  return useContext(ButtonGroupContext);
}
