import { useId, useState } from "react";
import { Button, Calendar, Card, Checkbox, Header, Text, type CalendarEvent } from "../../../index";

export function CalendarExample() {
  const filterId=useId();
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [showCoffee,setShowCoffee]=useState(true);
  const [highlightWeekends,setHighlightWeekends]=useState(true);
  const [anchor] = useState(() => new Date());
  const month = `${anchor.getFullYear()}-${String(anchor.getMonth() + 1).padStart(2, "0")}`;
  const today = `${month}-${String(anchor.getDate()).padStart(2, "0")}`;
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent>();
  const events: readonly CalendarEvent[] = [
    { id: "design", date: today, title: "Design review", time: "10:00 AM", color: "purple", description: "Review the next set of component ideas." },
    { id: "coffee", date: today, title: "Coffee with Ryan", time: "2:30 PM", color: "green", description: "A little time to catch up." },
    { id: "planning", date: `${month}-15`, title: "Plan next month", time: "All day", color: "blue" },
    { id: "writing", date: `${month}-20`, title: "Writing time", time: "9:00 AM", color: "pink" }
  ];
  return <Card className="mx-demo-card" aria-labelledby="calendar-example-title">
    <Header id="calendar-example-title" variant="h2" className="mx-demo-control-title">Calendar</Header>
    <Text variant="sm">Click a day with events to open its agenda. Close it or press Escape to return to the calendar.</Text>
    <Calendar highlightWeekends={highlightWeekends} toolbarActions={<Button size="sm" variant="secondary" aria-expanded={filtersOpen} aria-controls={filterId} onClick={()=>setFiltersOpen(value=>!value)}>Filters</Button>}
      headerContent={<div id={filterId} hidden={!filtersOpen}><Checkbox label="Include coffee catch-ups" checked={showCoffee} onChange={event=>{setShowCoffee(event.target.checked);setSelectedEvent(undefined);}}/><Checkbox label="Highlight weekends" checked={highlightWeekends} onChange={event=>setHighlightWeekends(event.target.checked)}/></div>}
      events={events.filter(event=>showCoffee||event.id!=="coffee")} daySummaries={{ [today]: { label: "9 notes", compactLabel: <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></svg><span>9</span></> } }} defaultValue={today} onChange={() => setSelectedEvent(undefined)} onEventClick={setSelectedEvent} />
    <Text role="status" variant="sm">{selectedEvent ? `${selectedEvent.title}: ${selectedEvent.description || selectedEvent.time || "All day"}` : ""}</Text>
  </Card>;
}
