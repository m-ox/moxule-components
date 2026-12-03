import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";

export interface SpacerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Multiples of --mx-space-unit. Defaults to 1 for a vertical spacer. */
  height?: number;
  /** Multiples of --mx-space-unit. Setting width alone creates a horizontal spacer. */
  width?: number;
  /** Draw a thin divider through the center of the space. */
  line?: boolean;
  /** Optional CSS color override for the divider. */
  lineColor?: string;
  sx?: CSSProperties;
  class?: string;
}

export const Spacer = forwardRef<HTMLSpanElement, SpacerProps>(function Spacer({ height, width, line = false, lineColor, sx, class: classProp, className, style, ...props }, ref) {
  const units = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;
  const dimensions = {
    ...(height !== undefined ? { "--mx-spacer-height": units(height) } : {}),
    ...(width !== undefined ? { "--mx-spacer-width": units(width) } : {}),
    ...(lineColor !== undefined ? { "--mx-spacer-line-color": lineColor } : {}),
    ...sx, ...style
  } as CSSProperties;
  return <span {...props} ref={ref} aria-hidden="true" className={["mx-spacer", className, classProp].filter(Boolean).join(" ")}
    data-mx-direction={width === undefined ? "vertical" : "horizontal"}
    data-mx-line={line || undefined}
    style={Object.keys(dimensions).length ? dimensions : undefined} />;
});
