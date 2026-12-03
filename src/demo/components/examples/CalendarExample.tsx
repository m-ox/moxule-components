import { useState } from "react";
import { Calendar, Card, Header, Text, type CalendarEvent } from "../../../index";

export function CalendarExample() {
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
    <Calendar events={events} defaultValue={today} onChange={() => setSelectedEvent(undefined)} onEventClick={setSelectedEvent} />
    <Text role="status" variant="sm">{selectedEvent ? `${selectedEvent.title}: ${selectedEvent.description || selectedEvent.time || "All day"}` : ""}</Text>
  </Card>;
}
