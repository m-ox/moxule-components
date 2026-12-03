import type { HTMLAttributes, ReactNode } from "react";

export type NavbarPosition = "sticky" | "static";

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  left?: ReactNode;
  right?: ReactNode;
  logo?: ReactNode;
  children?: ReactNode;
  position?: NavbarPosition;
  sx?: React.CSSProperties;
  class?: string;
}

export function Navbar({
  left,
  right,
  logo,
  children,
  position = "sticky",
  sx,
  class: classProp,
  className,
  style,
  ...props
}: NavbarProps) {
  return (
    <nav
      className={["mx-navbar", className, classProp].filter(Boolean).join(" ")}
      data-mx-navbar-position={position}
      style={{ ...sx, ...style }}
      {...props}
    >
      <div className="mx-navbar-left" data-mx-navbar="left">
        {left ?? logo}
      </div>
      <div className="mx-navbar-right" data-mx-navbar="right">
        {right ?? children}
      </div>
    </nav>
  );
}
