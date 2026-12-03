import { useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { FieldFeedback, fieldDescription, hasFieldError } from "../FormField/FormField";
import { useFormReset } from "../FormField/useFormReset";

export interface ToggleProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "children"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  required?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  ariaLabel?: string;
  label?: ReactNode;
  labelPosition?: "left" | "right";
  thumbOnIcon?: ReactNode;
  thumbOffIcon?: ReactNode;
  sx?: React.CSSProperties;
  class?: string;
}

export function Toggle({
  checked: controlled, defaultChecked = false, required, description, error, reserveErrorSpace,
  onCheckedChange,
  ariaLabel,
  label,
  labelPosition = "right",
  thumbOnIcon,
  thumbOffIcon,
  sx,
  class: classProp,
  className,
  style,
  disabled,
  id,
  onClick,
  name, value = "on", form,
  "aria-describedby": describedBy,
  ...props
}: ToggleProps) {
  const generatedId = useId();
  const buttonId = id ?? generatedId;
  const [local, setLocal] = useState(defaultChecked);
  const checked = controlled ?? local;
  const button = useRef<HTMLButtonElement>(null);
  useFormReset(button, () => { if (controlled === undefined) setLocal(defaultChecked); }, form);
  const hasLabel = label != null && label !== false;
  const toggleButton = (
    <button
      id={buttonId}
      ref={button}
      form={form}
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? (hasLabel ? undefined : "Toggle")}
      disabled={disabled}
      className={["mx-toggle", className, classProp].filter(Boolean).join(" ")}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          event.currentTarget.focus();
          if (controlled === undefined) setLocal(!checked);
          onCheckedChange?.(!checked);
        }
      }}
      style={{ ...sx, ...style }}
      {...props}
      type="button"
      aria-invalid={hasFieldError(error) ? true : props["aria-invalid"]}
      aria-required={required || undefined}
      aria-describedby={fieldDescription(buttonId, description, error, describedBy)}
    >
      <span className="mx-toggle-track">
        <span className="mx-toggle-thumb">{checked ? thumbOnIcon : thumbOffIcon}</span>
      </span>
    </button>
  );
  const control = !hasLabel ? toggleButton : (
    <span className="mx-toggle-wrapper">
      {labelPosition === "left" ? <label htmlFor={buttonId} className="mx-toggle-label">{label}</label> : null}
      {toggleButton}
      {labelPosition === "right" ? <label htmlFor={buttonId} className="mx-toggle-label">{label}</label> : null}
    </span>
  );
  const content = <>{control}{name || required ? <input className="mx-visually-hidden" type="checkbox" tabIndex={-1} aria-hidden="true"
    name={name} value={value} form={form} checked={checked} onChange={() => undefined} disabled={disabled} required={required}
    onInvalid={(event) => { event.preventDefault(); button.current?.focus(); }} /> : null}</>;
  return description != null || error || reserveErrorSpace ? <div className="mx-text-input-field">
    {content}
    {description != null ? <div id={`${buttonId}-description`} className="mx-text-input-description">{description}</div> : null}
    <FieldFeedback id={buttonId} label={label} error={error} reserveErrorSpace={reserveErrorSpace} />
  </div> : content;
}
