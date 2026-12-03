import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { parseTimestamp } from "./parseTimestamp";

export interface DateTimeProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  value: string | number | Date | null | undefined;
  timeZone?: string;
  locale?: string;
  format?: "datetime" | "date" | "time";
  hour12?: boolean;
  showYear?: boolean;
  showTimeZone?: boolean;
  assumeUTC?: boolean;
  fallback?: ReactNode;
  sx?: CSSProperties;
  class?: string;
}

export const DateTime = forwardRef<HTMLElement, DateTimeProps>(function DateTime({
  value, timeZone, locale, format = "datetime", hour12, showYear = false,
  showTimeZone = Boolean(timeZone), assumeUTC = true, fallback = "—",
  sx, style, className, class: classProp, title, "aria-label": ariaLabel, ...props
}, ref) {
  const date = parseTimestamp(value, assumeUTC);
  const shared = { ...props, ref: (node: HTMLElement | null) => {
    if (typeof ref === "function") return ref(node);
    if (ref) ref.current = node;
  }, className: ["mx-date-time", className, classProp].filter(Boolean).join(" "), style: { ...sx, ...style } };
  if (!date) return <span {...shared} title={title} aria-label={ariaLabel}>{fallback}</span>;
  try {
    const dateText = new Intl.DateTimeFormat(locale, { timeZone, month: "short", day: "numeric", ...(showYear ? { year: "numeric" } : {}) }).format(date);
    const timeText = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit", hour12, ...(showTimeZone ? { timeZoneName: "short" as const } : {}) }).format(date);
    const full = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full", timeStyle: "long", hour12 }).format(date);
    return <time {...shared} dateTime={date.toISOString()} title={title ?? full} aria-label={ariaLabel ?? (props["aria-labelledby"] ? undefined : full)}>
      {format === "date" ? dateText : format === "time" ? timeText : <>{dateText}<span aria-hidden="true"> · </span>{timeText}</>}
    </time>;
  } catch {
    return <span {...shared} title={title} aria-label={ariaLabel}>{fallback}</span>;
  }
});
