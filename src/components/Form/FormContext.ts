import { createContext, useContext } from "react";

export type FieldErrorDisplay = "inline" | "tooltip";

export const FormPresentation = createContext<{ errorDisplay: FieldErrorDisplay }>({ errorDisplay: "inline" });

export function useFormPresentation() {
  return useContext(FormPresentation);
}
