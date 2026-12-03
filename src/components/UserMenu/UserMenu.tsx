import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../Button/Button";
import { DropdownMenu, type DropdownMenuItem, type DropdownMenuProps } from "../DropdownMenu/DropdownMenu";
import { Avatar, type AvatarProps } from "../Avatar/Avatar";

export type UserMenuItem = DropdownMenuItem;

export interface UserMenuProps extends Omit<DropdownMenuProps, "trigger" | "label"> {
  label?: string;
  /** Decorative icon, avatar image, or initials. Avoid interactive content. */
  icon?: ReactNode;
  avatar?: Omit<AvatarProps, "size" | "decorative">;
  triggerProps?: Omit<ButtonProps, "children" | "icon" | "iconPosition" | "variant" | "aria-label">;
}

export function UserMenu({ label = "User menu", icon, avatar, triggerProps, align = "end", className, ...props }: UserMenuProps) {
  return (
    <DropdownMenu
      {...props}
      label={label}
      align={align}
      className={["mx-user-menu", className].filter(Boolean).join(" ")}
      trigger={
        <Button
          {...triggerProps}
          variant="secondary"
          className={["mx-user-menu-trigger", triggerProps?.className].filter(Boolean).join(" ")}
          aria-label={label}
        >
          <Avatar {...avatar} decorative icon={icon ?? avatar?.icon}
            color={avatar?.color ?? triggerProps?.color}
            className={["mx-user-menu-icon", avatar?.className].filter(Boolean).join(" ")} />
        </Button>
      }
    />
  );
}
