import { forwardRef, useId, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { Badge, type BadgeProps } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { Modal } from "../Modal/Modal";
import { addDays, addMonths, dateKey, parseDate, parseMonth } from "./dates";

export interface CalendarEvent {
  id: string;
  title: string;
  /** Local calendar date, YYYY-MM-DD. The app converts external time zones. */
  date: string;
  time?: string;
  description?: string;
  color?: BadgeProps["color"];
}
export interface CalendarDaySummary { label: string; compactLabel?: ReactNode; preview?: ReactNode; }
export interface CalendarProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onChange" | "defaultValue"> {
  events?: readonly CalendarEvent[];
  /** Optional per-date context, such as a note total, independent of event counts. */
  daySummaries?: Readonly<Record<string, string | CalendarDaySummary>>;
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  month?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  onEventClick?: (event: CalendarEvent) => void;
  locale?: string;
  weekStartsOn?: 0 | 1;
  /** Subtly distinguish Saturday and Sunday cells. Defaults to true. */
  highlightWeekends?: boolean;
  disabled?: boolean;
  showAgenda?: boolean;
  /** Additional accessible controls beside month navigation. */
  toolbarActions?: ReactNode;
  /** Optional content between the month toolbar and day grid. */
  headerContent?: ReactNode;
  sx?: CSSProperties;
  class?: string;
}

export const Calendar = forwardRef<HTMLElement, CalendarProps>(function Calendar({
  events = [], daySummaries = {}, value, defaultValue, onChange, month, defaultMonth, onMonthChange,
  onEventClick, locale, weekStartsOn = 0, highlightWeekends = true, disabled = false, showAgenda = true, toolbarActions, headerContent,
  sx, style, className, class: classProp, "aria-label": ariaLabel, "aria-labelledby": labelledBy, ...props
}, ref) {
  const today = dateKey(new Date());
  const [localValue, setLocalValue] = useState(() => dateKey(parseDate(defaultValue) ?? new Date()));
  const selected = dateKey(parseDate(value ?? localValue) ?? new Date());
  const [localMonth, setLocalMonth] = useState(() => dateKey(parseMonth(defaultMonth) ?? parseDate(value ?? defaultValue) ?? new Date()).slice(0, 7));
  const view = parseMonth(month ?? localMonth) ?? parseMonth(today.slice(0, 7))!;
  const viewKey = dateKey(view).slice(0, 7);
  const [focused, setFocused] = useState(selected);
  const grid = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef<string>();
  const headingId = useId();
  const agendaId = useId();
  const [agendaDate, setAgendaDate] = useState<string>();
  const [agendaRequested, setAgendaRequested] = useState(false);
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(view);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const weekdayLong = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const offset = (view.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(view, -offset);
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const tabStop = days.some((date) => dateKey(date) === focused) ? focused
    : days.some((date) => dateKey(date) === selected) ? selected : dateKey(view);
  const byDate = new Map<string, CalendarEvent[]>();
  for (const event of events) if (parseDate(event.date)) byDate.set(event.date, [...(byDate.get(event.date) ?? []), event]);
  const agendaEvents = byDate.get(agendaDate ?? "") ?? [];
  const agendaOpen = showAgenda && !disabled && agendaRequested && agendaDate === selected && selected.slice(0, 7) === viewKey && agendaEvents.length > 0;
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    const node = grid.current?.querySelector<HTMLButtonElement>(`button[data-date="${pendingFocus.current}"]`);
    if (node) { node.focus(); pendingFocus.current = undefined; }
  }, [focused, viewKey]);
  const changeMonth = (date: Date) => {
    const next = dateKey(date).slice(0, 7);
    if (next === viewKey) return;
    setAgendaRequested(false);
    if (month === undefined) setLocalMonth(next);
    onMonthChange?.(next);
  };
  const select = (date: Date) => {
    const key = dateKey(date);
    setFocused(key); changeMonth(date);
    if (value === undefined) setLocalValue(key);
    setAgendaDate(key); setAgendaRequested(showAgenda && (byDate.get(key)?.length ?? 0) > 0);
    onChange?.(key);
  };
  return <section {...props} ref={ref} aria-label={ariaLabel ?? (labelledBy ? undefined : "Calendar")} aria-labelledby={labelledBy}
    className={["mx-calendar", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
    <div className="mx-calendar-toolbar">
      <h3 id={headingId} aria-live="polite" aria-atomic="true">{monthLabel}</h3>
      <div className="mx-calendar-navigation">
        {toolbarActions}
        <Button disabled={disabled} variant="secondary" onClick={() => { const next = addMonths(view, -1); setFocused(dateKey(next)); changeMonth(next); }} aria-label="Previous month">‹</Button>
        <Button disabled={disabled} variant="secondary" onClick={() => select(parseDate(today)!)}>Today</Button>
        <Button disabled={disabled} variant="secondary" onClick={() => { const next = addMonths(view, 1); setFocused(dateKey(next)); changeMonth(next); }} aria-label="Next month">›</Button>
      </div>
    </div>
    {headerContent}
    <div className="mx-calendar-layout">
      <table ref={grid} role="grid" aria-labelledby={headingId} className="mx-calendar-grid">
        <thead><tr>{days.slice(0, 7).map((date) => <th key={dateKey(date)} scope="col" aria-label={weekdayLong.format(date)}>{weekday.format(date)}</th>)}</tr></thead>
        <tbody>{Array.from({ length: 6 }, (_, row) => <tr key={row}>{days.slice(row * 7, row * 7 + 7).map((date) => {
          const key = dateKey(date), entries = byDate.get(key) ?? [], isSelected = selected === key;
          const summary = daySummaries[key];
          const summaryLabel = typeof summary === "string" ? summary : summary?.label;
          const compactSummary = typeof summary === "string" ? summary : summary?.compactLabel ?? summaryLabel;
          return <td key={key} role="gridcell" aria-selected={isSelected}>
            <button type="button" className="mx-calendar-day" data-date={key} data-mx-weekend={highlightWeekends && (date.getDay() === 0 || date.getDay() === 6) || undefined} data-mx-selected={isSelected || undefined}
              data-mx-outside={key.slice(0, 7) !== viewKey || undefined} disabled={disabled} tabIndex={key === tabStop ? 0 : -1}
              aria-current={key === today ? "date" : undefined} aria-label={`${fullDate.format(date)}${summaryLabel ? `, ${summaryLabel}` : ""}${entries.length ? `, ${entries.length} ${entries.length === 1 ? "event" : "events"}` : ""}`}
              aria-haspopup={showAgenda && entries.length > 0 ? "dialog" : undefined}
              aria-expanded={showAgenda && entries.length > 0 ? isSelected && agendaOpen : undefined}
              aria-controls={isSelected && agendaOpen ? agendaId : undefined}
              onFocus={() => setFocused(key)} onClick={(event) => { event.currentTarget.focus(); select(date); }} onKeyDown={(event) => {
                if (event.altKey || event.ctrlKey || event.metaKey || disabled) return;
                const dayOffset = (date.getDay() - weekStartsOn + 7) % 7;
                const next = event.key === "ArrowLeft" ? addDays(date, -1) : event.key === "ArrowRight" ? addDays(date, 1)
                  : event.key === "ArrowUp" ? addDays(date, -7) : event.key === "ArrowDown" ? addDays(date, 7)
                  : event.key === "Home" ? addDays(date, -dayOffset) : event.key === "End" ? addDays(date, 6 - dayOffset)
                  : event.key === "PageUp" ? addMonths(date, event.shiftKey ? -12 : -1)
                  : event.key === "PageDown" ? addMonths(date, event.shiftKey ? 12 : 1) : undefined;
                if (!next) return;
                event.preventDefault(); pendingFocus.current = dateKey(next); setFocused(dateKey(next)); changeMonth(next);
              }}>
              <span className="mx-calendar-day-number" aria-hidden="true">{date.getDate()}{key === today ? <span className="mx-calendar-today-dot" /> : null}</span>
              {summaryLabel ? <span className="mx-calendar-day-summary" aria-hidden="true" title={summaryLabel}>
                <span className="mx-calendar-day-summary-full">{summaryLabel}</span>
                <span className="mx-calendar-day-summary-compact">{compactSummary}</span>
              </span> : null}
              {typeof summary !== "string" && summary?.preview && <span className="mx-calendar-day-preview" aria-hidden="true">{summary.preview}</span>}
              <span className="mx-calendar-events" aria-hidden="true">
                {entries.slice(0, 2).map((entry) => <Badge key={entry.id} color={entry.color}>{entry.title}</Badge>)}
                {entries.length > 2 ? <span className="mx-calendar-more">+{entries.length - 2} more</span> : null}
              </span>
              {entries.length ? <span className="mx-calendar-compact-events" aria-hidden="true" title={`${entries.length} ${entries.length === 1 ? "event" : "events"}`}>
                {entries.slice(0, 3).map(entry => <Badge key={entry.id} color={entry.color} title={entry.title}>{null}</Badge>)}
              </span> : null}
            </button>
          </td>;
        })}</tr>)}</tbody>
      </table>
    </div>
    <Modal id={agendaId} open={agendaOpen} onOpenChange={setAgendaRequested} onDismiss={() => setAgendaRequested(false)} size="sm" closeLabel="Close agenda"
      title={agendaDate ? new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric" }).format(parseDate(agendaDate)!) : "Day events"}>
      <div className="mx-calendar-agenda">
        <ul>{agendaEvents.map((entry) => <li key={entry.id}>
          {entry.time ? <span className="mx-calendar-event-time">{entry.time}</span> : null}
          {onEventClick ? <button type="button" disabled={disabled} className="mx-calendar-event-action" onClick={() => onEventClick(entry)}><Badge color={entry.color}>{entry.title}</Badge></button>
            : <Badge color={entry.color}>{entry.title}</Badge>}
          {entry.description ? <p>{entry.description}</p> : null}
        </li>)}</ul>
      </div>
    </Modal>
  </section>;
});
