import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Calendar, type CalendarEvent } from "./Calendar";

it("shows day summaries independently of events and exposes them in date names", () => {
  render(<Calendar locale="en-US" month="2026-12" daySummaries={{ "2026-12-03": { label: "9 notes", compactLabel: "9" } }} events={[
    { id: "meeting", title: "Meeting", date: "2026-12-03" }
  ]} showAgenda={false} />);
  const date = screen.getByRole("button", { name: /December 3, 2026, 9 notes, 1 event/ });
  expect(date).toHaveTextContent("9 notes");
  expect(date).not.toHaveAttribute("aria-haspopup");
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => { if (vi.isFakeTimers()) vi.useRealTimers(); });

it("renders custom compact summaries and event markers while retaining exact accessible totals", () => {
  render(<Calendar locale="en-US" month="2026-12" showAgenda={false} daySummaries={{
    "2026-12-03": { label: "128 notes", compactLabel: <><svg aria-hidden="true" /><span>99+</span></> }
  }} events={Array.from({ length: 4 }, (_, index) => ({ id: String(index), title: `Event ${index + 1}`, date: "2026-12-03" }))} />);
  const date = screen.getByRole("button", { name: "Thursday, December 3, 2026, 128 notes, 4 events" });
  expect(within(date).getByText("99+")).toBeInTheDocument();
  expect(date.querySelectorAll(".mx-calendar-compact-events > .mx-badge")).toHaveLength(3);
  expect(date.querySelector(".mx-calendar-compact-count")).toBeNull();
});

const events: readonly CalendarEvent[] = [
  { id: "review", date: "2026-12-02", title: "Design review", time: "10:00 AM", color: "purple", description: "Review the new controls." },
  { id: "coffee", date: "2026-12-02", title: "Coffee", time: "2:30 PM" },
  { id: "writing", date: "2026-12-02", title: "Writing time" },
  { id: "bad", date: "2026-02-31", title: "Invalid event" }
];
function day(key: string) { return document.querySelector<HTMLButtonElement>(`.mx-calendar-day[data-date="${key}"]`)!; }

it("renders a month grid, event counts, one tab stop, and selected-day event actions", () => {
  const onEventClick = vi.fn();
  const onChange = vi.fn();
  render(<Calendar locale="en-US" defaultValue="2026-12-02" events={events} onEventClick={onEventClick} onChange={onChange} />);
  const grid = screen.getByRole("grid", { name: "December 2026" });
  expect(within(grid).getAllByRole("gridcell")).toHaveLength(42);
  expect(grid.querySelectorAll('button[tabindex="0"]')).toHaveLength(1);
  expect(day("2026-12-02")).toHaveAccessibleName("Wednesday, December 2, 2026, 3 events");
  expect(day("2026-12-02").closest("td")).toHaveAttribute("aria-selected", "true");
  expect(within(day("2026-12-02")).getByText("+1 more")).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.click(day("2026-12-02"));
  const agenda = screen.getByRole("dialog", { name: "December 2, 2026" });
  fireEvent.click(within(agenda).getByRole("button", { name: "Design review" }));
  expect(onEventClick).toHaveBeenCalledWith(events[0]);
  expect(screen.queryByText("Invalid event")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close agenda" }));
  act(() => vi.advanceTimersByTime(240));
  fireEvent.click(day("2026-12-03"));
  expect(onChange).toHaveBeenCalledWith("2026-12-03");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("moves keyboard focus across month boundaries without changing selection until activated", () => {
  const onChange = vi.fn();
  render(<Calendar locale="en-US" defaultValue="2026-01-31" onChange={onChange} weekStartsOn={1} />);
  act(() => day("2026-01-31").focus());
  fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
  expect(screen.getByRole("grid", { name: "February 2026" })).toBeInTheDocument();
  expect(day("2026-02-28")).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
  expect(day("2026-03-01")).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: "Home" });
  expect(day("2026-02-23")).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: "End" });
  expect(day("2026-03-01")).toHaveFocus();
  fireEvent.click(document.activeElement!);
  expect(onChange).toHaveBeenCalledWith("2026-03-01");
  expect(day("2026-03-01").closest("td")).toHaveAttribute("aria-selected", "true");
  fireEvent.keyDown(document.activeElement!, { key: "PageUp", shiftKey: true });
  expect(day("2025-03-01")).toHaveFocus();
});

it("retains native header focus, supports controlled dates/months and never submits a form", () => {
  const onSubmit = vi.fn((event) => event.preventDefault());
  const onChange = vi.fn(), onMonthChange = vi.fn();
  const { rerender } = render(<form onSubmit={onSubmit}><Calendar locale="en-US" value="2026-12-02" month="2026-12" onChange={onChange} onMonthChange={onMonthChange} /></form>);
  const next = screen.getByRole("button", { name: "Next month" });
  act(() => next.focus()); fireEvent.click(next);
  expect(onMonthChange).toHaveBeenCalledWith("2027-01");
  expect(next).toHaveFocus();
  expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
  fireEvent.click(day("2026-12-04"));
  expect(onChange).toHaveBeenCalledWith("2026-12-04");
  expect(day("2026-12-02").closest("td")).toHaveAttribute("aria-selected", "true");
  expect(onSubmit).not.toHaveBeenCalled();
  rerender(<Calendar locale="en-US" value="2027-01-04" month="2027-01" />);
  expect(day("2027-01-04").closest("td")).toHaveAttribute("aria-selected", "true");
});

it("marks today, navigates to it, and supports disabled state and an agenda-free layout", () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 2, 12));
  try {
    const { rerender } = render(<Calendar defaultMonth="2026-11" defaultValue="2026-11-10" locale="en-US" />);
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(day("2026-12-02")).toHaveAttribute("aria-current", "date");
    expect(day("2026-12-02").closest("td")).toHaveAttribute("aria-selected", "true");
    rerender(<Calendar locale="en-US" value="2026-12-02" month="2026-12" disabled showAgenda={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  } finally { vi.useRealTimers(); }
});

it.each(["close", "escape", "backdrop"])("dismisses the agenda through %s and restores focus to the date", (method) => {
  render(<Calendar locale="en-US" defaultValue="2026-12-02" events={events} />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  const date = day("2026-12-02");
  fireEvent.click(date);
  const modal = screen.getByRole("dialog", { name: "December 2, 2026" });
  expect(date).toHaveAttribute("aria-haspopup", "dialog");
  expect(date).toHaveAttribute("aria-controls", modal.id);
  expect(within(modal).getByRole("button", { name: "Close agenda" })).toHaveFocus();
  expect(document.body.style.overflow).toBe("hidden");
  if (method === "close") fireEvent.click(screen.getByRole("button", { name: "Close agenda" }));
  if (method === "escape") fireEvent(modal, new Event("cancel", { cancelable: true }));
  if (method === "backdrop") fireEvent.click(modal, { clientX: -1, clientY: -1 });
  act(() => vi.advanceTimersByTime(240));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(date).toHaveFocus();
  expect(date).toHaveAttribute("aria-expanded", "false");
  expect(document.body.style.overflow).toBe("");
  fireEvent.click(date);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

it("keeps date navigation free of dialogs and omits the agenda when disabled", () => {
  const { rerender } = render(<Calendar defaultValue="2026-12-01" events={events} />);
  act(() => day("2026-12-01").focus());
  fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
  expect(day("2026-12-02")).toHaveFocus();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.click(day("2026-12-02"));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  rerender(<Calendar value="2026-12-02" month="2026-12" events={events} showAgenda={false} />);
  act(() => vi.advanceTimersByTime(240));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.click(day("2026-12-02"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  rerender(<Calendar value="2026-12-02" month="2026-12" events={events} />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("dismisses immediately with reduced motion and releases scroll locking on unmount", () => {
  const original = window.matchMedia;
  window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  try {
    const { unmount } = render(<Calendar defaultValue="2026-12-02" events={events} />);
    fireEvent.click(day("2026-12-02"));
    fireEvent.click(screen.getByRole("button", { name: "Close agenda" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(day("2026-12-02")).toHaveFocus();
    fireEvent.click(day("2026-12-02"));
    unmount();
    expect(document.body.style.overflow).toBe("");
  } finally { window.matchMedia = original; }
});

it('identifies weekend dates independently of week start and supports disabling their tint',()=>{
 const app=render(<Calendar month="2026-12" weekStartsOn={1} showAgenda={false}/>);
 const day=(key:string)=>app.container.querySelector(`[data-date="${key}"]`)!;
 expect(day('2026-12-05')).toHaveAttribute('data-mx-weekend','true');
 expect(day('2026-12-06')).toHaveAttribute('data-mx-weekend','true');
 expect(day('2026-12-07')).not.toHaveAttribute('data-mx-weekend');
 app.rerender(<Calendar month="2026-12" highlightWeekends={false}/>);
 expect(day('2026-12-05')).not.toHaveAttribute('data-mx-weekend');
});
it('renders a supplied day preview alongside its accessible count',()=>{
 render(<Calendar month="2026-12" daySummaries={{'2026-12-03':{label:'1 note',preview:<img src="/doodle.png" alt="Doodle"/>}}}/>);
 const day=screen.getByRole('button',{name:/December 3, 2026, 1 note/});expect(day.querySelector('img')).toHaveAttribute('src','/doodle.png');
});
