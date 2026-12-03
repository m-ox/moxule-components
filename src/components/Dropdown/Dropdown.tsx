import { forwardRef, useId, type CSSProperties, type ReactNode, type SelectHTMLAttributes } from "react";
import { FormField, type FormFieldControlProps } from "../FormField/FormField";

export interface DropdownOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface DropdownProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children" | "onChange"> {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  sx?: CSSProperties;
  class?: string;
}

export const Dropdown = forwardRef<HTMLSelectElement, DropdownProps>(function Dropdown({
  options,
  value,
  onChange,
  sx,
  class: classProp,
  className,
  style,
  label, description, error, reserveErrorSpace, id,
  "aria-describedby": describedBy, "aria-invalid": invalid,
  ...props
}, ref) {
  const generated = useId();
  const renderSelect = (control: FormFieldControlProps) => (
    <span
      className="mx-dropdown-wrapper"
      data-mx-disabled={props.disabled || undefined}
      hidden={props.hidden}
      style={{ width: style?.width ?? sx?.width, maxWidth: style?.maxWidth ?? sx?.maxWidth }}
    >
      <select
        {...props}
        {...control}
        ref={ref}
        className={["mx-dropdown", className, classProp].filter(Boolean).join(" ")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ ...sx, ...style }}
      >
        {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
      </select>
      {!props.multiple && (!props.size || props.size <= 1) ? (
        <svg
          className="mx-dropdown-caret"
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 12 8"
          style={{ color: style?.color ?? sx?.color }}
        >
          <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
  return label != null || description != null || error || reserveErrorSpace
    ? <FormField id={id ?? generated} label={label} description={description} error={error} reserveErrorSpace={reserveErrorSpace}
        required={props.required} describedBy={describedBy} invalid={invalid}>{renderSelect}</FormField>
    : renderSelect({ id: id ?? generated, "aria-describedby": describedBy, "aria-invalid": invalid });
});
