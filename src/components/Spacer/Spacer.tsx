import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";

export interface SpacerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Multiples of --mx-space-unit. Defaults to 1 for a vertical spacer. */
  height?: number;
  /** Multiples of --mx-space-unit. Setting width alone creates a horizontal spacer. */
  width?: number;
  sx?: CSSProperties;
  class?: string;
}

export const Spacer = forwardRef<HTMLSpanElement, SpacerProps>(function Spacer({ height, width, sx, class: classProp, className, style, ...props }, ref) {
  const units = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
  const dimensions = {
    ...(height !== undefined ? { "--mx-spacer-height": units(height) } : {}),
    ...(width !== undefined ? { "--mx-spacer-width": units(width) } : {}),
    ...sx, ...style
  } as CSSProperties;
  return <span {...props} ref={ref} aria-hidden="true" className={["mx-spacer", className, classProp].filter(Boolean).join(" ")}
    data-mx-direction={width === undefined ? "vertical" : "horizontal"}
    style={Object.keys(dimensions).length ? dimensions : undefined} />;
});
