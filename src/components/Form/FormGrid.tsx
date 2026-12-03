import { forwardRef, type CSSProperties, type FieldsetHTMLAttributes, type ReactNode } from "react";

export interface FormGridProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  legend?: ReactNode;
  sx?: CSSProperties;
  class?: string;
}

export const FormGrid = forwardRef<HTMLFieldSetElement, FormGridProps>(function FormGrid({
  children, columns = 1, legend, className, class: classProp, sx, style, ...props
}, ref) {
  return <div className="mx-form-grid-container">
    <fieldset {...props} ref={ref} className={["mx-form-grid", className, classProp].filter(Boolean).join(" ")}
      data-mx-columns={columns} style={{ ...sx, ...style }}>
      {legend != null ? <legend className="mx-form-grid-legend">{legend}</legend> : null}
      {children}
    </fieldset>
  </div>;
});
