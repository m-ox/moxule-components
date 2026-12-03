import { forwardRef, useMemo, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { useTheme } from "../../theme/ThemeProvider";
import { deriveThemeFromColor, isThemeName, normalizeHexColor, type ThemeName } from "../../theme/theme";

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "color"> {
  children: ReactNode;
  /** A theme palette name or a three/six-digit hex color. */
  color?: ThemeName | string;
  sx?: CSSProperties;
  class?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({
  children, color, sx, style, className, class: classProp, ...props
}, ref) {
  const { mode } = useTheme();
  const palette = color && isThemeName(color) ? color : undefined;
  const hex = color && !palette ? normalizeHexColor(color) : undefined;
  const custom = useMemo(() => hex ? deriveThemeFromColor(hex, mode) : undefined, [hex, mode]);
  const customColors = custom ? {
    "--mx-badge-bg": custom.buttonSecondaryBg,
    "--mx-badge-text": custom.buttonSecondaryText
  } as CSSProperties : undefined;

  return <span {...props} ref={ref}
    className={["mx-badge", className, classProp].filter(Boolean).join(" ")}
    data-mx-color={palette} data-mx-color-mode={palette ? mode : undefined}
    style={{ ...customColors, ...sx, ...style }}>{children}</span>;
});
