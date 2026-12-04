import type { HTMLAttributes, ReactNode } from "react";
import { useTheme } from "../../theme/ThemeProvider";
import type { ThemeName } from "../../theme/theme";

type CardAppearance = "solid" | "outline" | "none";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  color?: ThemeName;
  appearance?: CardAppearance;
  gap?: number;
  freestyle?: boolean;
  /** Optional border colors, blended diagonally when more than one is supplied. */
  borderColors?: readonly string[];
  sx?: React.CSSProperties;
  class?: string;
}

export function Card({
  children,
  color,
  appearance = "solid",
  gap,
  freestyle = false,
  borderColors = [],
  sx,
  class: classProp,
  className,
  style,
  ...props
}: CardProps) {
  const { mode } = useTheme();
  const colors = [...new Set(borderColors.map(value => value.trim()).filter(Boolean))];
  const border = colors.length ? `linear-gradient(135deg, ${colors.length === 1 ? `${colors[0]}, ${colors[0]}` : colors.join(", ")})` : undefined;

  return (
    <article
      className={["mx-card", className, classProp].filter(Boolean).join(" ")}
      data-mx-appearance={appearance}
      data-mx-freestyle={freestyle || undefined}
      data-mx-border={border ? "true" : undefined}
      data-mx-color={color}
      data-mx-color-mode={color ? mode : undefined}
      style={{ ...(gap !== undefined ? { "--mx-card-gap": Number.isFinite(gap) ? Math.max(0, gap) : 0 } : {}), ...(border ? { "--mx-card-border-background": border } : {}), ...sx, ...style } as React.CSSProperties}
      {...props}
    >{children}</article>
  );
}
