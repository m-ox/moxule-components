import { FormField } from "../FormField/FormField";
import { forwardRef, useId, type CSSProperties, type TextareaHTMLAttributes, type ReactNode } from "react";

export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children"> {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  sx?: CSSProperties;
  class?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({
  label, description, error, reserveErrorSpace = false, id, rows = 4, sx, class: classProp, className, style,
  "aria-describedby": describedBy, "aria-invalid": invalid, ...props
}, ref) {
  const generated = useId();
  const inputId = id ?? `${generated}-input`;
  return (
    <FormField id={inputId} label={label} description={description} error={error} required={props.required}
      reserveErrorSpace={reserveErrorSpace} describedBy={describedBy} invalid={invalid}>
      {(control) => <textarea {...props} {...control} ref={ref} rows={rows}
        className={["mx-text-input", "mx-text-area", className, classProp].filter(Boolean).join(" ")}
        style={{ ...sx, ...style }} />}
    </FormField>
  );
});
