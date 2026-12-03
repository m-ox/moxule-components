import { forwardRef, useId, type AriaAttributes, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { FieldError } from "../FieldError/FieldError";
import { Tooltip } from "../Tooltip/Tooltip";
import { useFormPresentation, type FieldErrorDisplay } from "../Form/FormContext";

export interface FieldFeedbackProps {
  id: string;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  errorDisplay?: FieldErrorDisplay;
  indicator?: boolean;
  label?: ReactNode;
}

export function hasFieldError(error: ReactNode) {
  return error != null && error !== false && error !== "";
}

export function fieldDescription(id: string, description: ReactNode, error: ReactNode, describedBy?: string) {
  return [description != null ? `${id}-description` : undefined, hasFieldError(error) ? `${id}-error` : undefined, describedBy].filter(Boolean).join(" ") || undefined;
}

export function RequiredMarker() {
  return <span className="mx-field-required" aria-hidden="true"> *</span>;
}

export function ValidationIndicator({ error, label }: { error: ReactNode; label?: ReactNode }) {
  return <span className="mx-validation-indicator">
    <Tooltip content={error} side="top">
      <button type="button" className="mx-validation-trigger" aria-label={typeof label === "string" ? `Validation error for ${label}` : "Validation error"}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v6" />
          <circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </Tooltip>
  </span>;
}

export function FieldFeedback({ id, error, reserveErrorSpace, errorDisplay, indicator = true, label }: FieldFeedbackProps) {
  const form = useFormPresentation();
  const message = hasFieldError(error) ? <FieldError id={`${id}-error`}>{error}</FieldError> : null;
  if ((errorDisplay ?? form.errorDisplay) === "tooltip") return message ? <>
    {indicator ? <ValidationIndicator error={error} label={label} /> : null}
    <div className="mx-visually-hidden">{message}</div>
  </> : null;
  return reserveErrorSpace ? <div className="mx-field-feedback">{message}</div> : message;
}

export interface FormFieldControlProps {
  id: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
}

export interface FormFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  reserveErrorSpace?: boolean;
  describedBy?: string;
  invalid?: AriaAttributes["aria-invalid"];
  errorDisplay?: FieldErrorDisplay;
  children: (control: FormFieldControlProps) => ReactNode;
  sx?: CSSProperties;
  class?: string;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField({
  id, label, description, error, required, reserveErrorSpace, describedBy, invalid, errorDisplay, children,
  className, class: classProp, sx, style, ...props
}, ref) {
  const generated = useId();
  const controlId = id ?? `${generated}-input`;
  const form = useFormPresentation();
  const display = errorDisplay ?? form.errorDisplay;
  const tooltipError = display === "tooltip" && hasFieldError(error);
  return <div {...props} ref={ref} className={["mx-text-input-field", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
    {label != null ? <label htmlFor={controlId} className="mx-text-input-label">{label}{required ? <RequiredMarker /> : null}</label> : null}
    {description != null ? <div id={`${controlId}-description`} className="mx-text-input-description">{description}</div> : null}
    <div className="mx-field-control" data-mx-error-indicator={tooltipError || undefined}>
      {children({ id: controlId, required, "aria-describedby": fieldDescription(controlId, description, error, describedBy), "aria-invalid": hasFieldError(error) ? true : invalid })}
      {tooltipError ? <ValidationIndicator error={error} label={label} /> : null}
    </div>
    <FieldFeedback id={controlId} error={error} reserveErrorSpace={reserveErrorSpace} errorDisplay={display} indicator={false} />
  </div>;
});
