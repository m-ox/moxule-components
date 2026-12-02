import type { HTMLAttributes, ReactNode } from "react";

export interface FieldErrorProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Associate with a field using its aria-describedby. Prefer the field's error prop when available. */
export function FieldError({ children, className, ...props }: FieldErrorProps) {
  return <div {...props} role="alert" aria-atomic="true" className={["mx-field-error", className].filter(Boolean).join(" ")}>{children}</div>;
}
