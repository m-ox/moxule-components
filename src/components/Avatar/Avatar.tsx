import { forwardRef, useState, type CSSProperties, type HTMLAttributes, type ImgHTMLAttributes, type ReactNode } from "react";
import type { SizeScale } from "../../system/scale";
import { useTheme } from "../../theme/ThemeProvider";
import type { ThemeName } from "../../theme/theme";
import { PersonIcon } from "../icons/PersonIcon";

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "color"> {
  name?: string;
  src?: string;
  initials?: string;
  icon?: ReactNode;
  size?: SizeScale;
  color?: ThemeName;
  decorative?: boolean;
  imageProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "children">;
  sx?: CSSProperties;
  class?: string;
}

function nameInitials(name?: string) {
  const words = name?.trim().split(/\s+/u).filter(Boolean) ?? [];
  return [words[0], words.length > 1 ? words[words.length - 1] : undefined]
    .filter(Boolean).map((word) => Array.from(word!)[0]).join("").toUpperCase();
}

function AvatarImage({ src, imageProps, fallback }: Pick<AvatarProps, "src" | "imageProps"> & { fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return <img {...imageProps} src={src} alt="" aria-hidden="true"
    className={["mx-avatar-image", imageProps?.className].filter(Boolean).join(" ")}
    onError={(event) => { setFailed(true); imageProps?.onError?.(event); }} />;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({
  name, src, initials, icon, size = "md", color, decorative = false, imageProps,
  sx, style, className, class: classProp, "aria-label": ariaLabel, "aria-labelledby": labelledBy, ...props
}, ref) {
  const { mode } = useTheme();
  const letters = initials?.trim() || nameInitials(name);
  const fallback = icon ?? (letters || <PersonIcon />);
  const hidden = decorative || props["aria-hidden"] === true || props["aria-hidden"] === "true";
  return <span {...props} ref={ref}
    className={["mx-avatar", className, classProp].filter(Boolean).join(" ")}
    data-mx-size={size} data-mx-color={color} data-mx-color-mode={color ? mode : undefined}
    role={hidden ? undefined : props.role ?? "img"} aria-hidden={hidden || undefined}
    aria-label={hidden ? undefined : ariaLabel ?? (labelledBy ? undefined : name?.trim() || initials?.trim() || "User avatar")}
    aria-labelledby={hidden ? undefined : labelledBy} style={{ ...sx, ...style }}>
    {src || imageProps?.srcSet ? <AvatarImage key={JSON.stringify([src, imageProps?.srcSet, imageProps?.sizes])}
      src={src} imageProps={imageProps} fallback={fallback} /> : fallback}
  </span>;
});
