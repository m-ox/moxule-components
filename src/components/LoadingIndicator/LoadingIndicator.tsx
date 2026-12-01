import type { HTMLAttributes } from "react";

export interface LoadingIndicatorProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingIndicator({ label = "Loading…", size = "md", className, ...props }: LoadingIndicatorProps) {
  return <div {...props} className={["mx-loading-indicator", className].filter(Boolean).join(" ")} data-mx-size={size} role="status" aria-live="polite">
    <span className="mx-loading-dots" aria-hidden="true"><span /><span /><span /></span>
    <span className="mx-loading-label">{label}</span>
  </div>;
}
