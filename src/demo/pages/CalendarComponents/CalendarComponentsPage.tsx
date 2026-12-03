import { Section } from "../../../index";
import { CalendarExample } from "../../components/examples/CalendarExample";
import { DateTimeExample } from "../../components/examples/DateTimeExample";

export function CalendarComponentsPage() {
  return <Section title="Calendar & Dates" description="Browse events and display timestamps in the right time zone."
    headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <CalendarExample /><DateTimeExample />
  </Section>;
}
