import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";
import type { SizeScale } from "../../system/scale";
import type { ThemeName } from "../../theme/theme";
import { Avatar, type AvatarProps } from "../Avatar/Avatar";
import { Button } from "../Button/Button";
import { Popover } from "../Popover/Popover";

export interface AvatarGroupItem extends Omit<AvatarProps, "id" | "size" | "decorative" | "name"> {
  id: string;
  name: string;
}

export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  items: readonly AvatarGroupItem[];
  size?: SizeScale;
  color?: ThemeName;
  /** Number of people shown before the additional +N control. */
  max?: number;
  overlap?: boolean;
  overflowLabel?: string;
  sx?: CSSProperties;
  class?: string;
}

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup({
  items, size = "md", color, max = 4, overlap = true, overflowLabel = "More people",
  sx, style, className, class: classProp, "aria-label": ariaLabel, "aria-labelledby": labelledBy, ...props
}, ref) {
  if (!items.length) return null;
  const limit = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : items.length;
  const shown = items.slice(0, limit);
  const remaining = items.slice(limit);
  return <div {...props} ref={ref} role={props.role ?? "group"}
    aria-label={ariaLabel ?? (labelledBy ? undefined : "People")} aria-labelledby={labelledBy}
    className={["mx-avatar-group", className, classProp].filter(Boolean).join(" ")}
    data-mx-size={size} data-mx-overlap={overlap || undefined} style={{ ...sx, ...style }}>
    <ul className="mx-avatar-group-list">
      {shown.map(({ id, ...person }, index) => <li key={id} className="mx-avatar-group-item"
        style={{ "--mx-avatar-order": -index } as CSSProperties}>
        <Avatar {...person} size={size} color={person.color ?? color} />
      </li>)}
      {remaining.length ? <li className="mx-avatar-group-item mx-avatar-group-more"
        style={{ "--mx-avatar-order": -shown.length } as CSSProperties}>
        <Popover label={overflowLabel} align="end" tail className="mx-avatar-group-popover"
          trigger={<Button className="mx-avatar-group-overflow" variant="secondary"
            aria-label={`Show ${remaining.length} more ${remaining.length === 1 ? "person" : "people"}`}>
            <Avatar decorative size={size} color={color} initials={`+${remaining.length}`} />
          </Button>}>
          <ul className="mx-avatar-group-people">
            {remaining.map(({ id, ...person }) => <li key={id}>
              <Avatar {...person} decorative size="sm" color={person.color ?? color} />
              <span>{person.name}</span>
            </li>)}
          </ul>
        </Popover>
      </li> : null}
    </ul>
  </div>;
});
