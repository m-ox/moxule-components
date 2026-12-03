import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { SizeScale } from "../../system/scale";
import { useTheme } from "../../theme/ThemeProvider";
import type { ThemeName } from "../../theme/theme";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = SizeScale;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  variant?: ButtonVariant;
  size?: ButtonSize;
  color?: ThemeName;
  loading?: boolean;
  loadingLabel?: ReactNode;
  sx?: React.CSSProperties;
  class?: string;
}

export function Button({
  children,
  icon,
  iconPosition = "start",
  variant = "primary",
  size = "md",
  color,
  disabled,
  loading = false, loadingLabel,
  sx,
  class: classProp,
  className,
  style,
  ...props
}: ButtonProps) {
  const { mode } = useTheme();

  return (
    <button
      type="button"
      className={["mx-button", className, classProp].filter(Boolean).join(" ")}
      data-mx-variant={variant}
      data-mx-size={size}
      data-mx-color={color}
      data-mx-color-mode={color ? mode : undefined}
      style={{ ...sx, ...style }}
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"] || undefined}
    >{loading ? <span aria-hidden="true" className="mx-button-loader mx-loading-dots"><span /><span /><span /></span> : icon != null && iconPosition === "start" && <span className="mx-button-icon" aria-hidden="true">{icon}</span>}{loading ? loadingLabel ?? children : children}{!loading && icon != null && iconPosition === "end" && <span className="mx-button-icon" aria-hidden="true">{icon}</span>}</button>
  );
}
