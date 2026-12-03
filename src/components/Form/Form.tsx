import { forwardRef, type CSSProperties, type FormHTMLAttributes, type ReactNode } from "react";
import { FormPresentation, type FieldErrorDisplay } from "./FormContext";

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode;
  /** Tighter field spacing with no empty reserved error rows. */
  compact?: boolean;
  errorDisplay?: FieldErrorDisplay;
  sx?: CSSProperties;
  class?: string;
}

export const Form = forwardRef<HTMLFormElement, FormProps>(function Form({
  children, compact = false, errorDisplay = compact ? "tooltip" : "inline", className, class: classProp, sx, style, ...props
}, ref) {
  return <FormPresentation.Provider value={{ errorDisplay }}>
    <form {...props} ref={ref} className={["mx-form", className, classProp].filter(Boolean).join(" ")}
      data-mx-compact={compact || undefined} style={{ ...sx, ...style }}>{children}</form>
  </FormPresentation.Provider>;
});
