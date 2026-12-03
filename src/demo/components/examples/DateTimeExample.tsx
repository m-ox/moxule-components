import { useState } from "react";
import { Card, DateTime, Dropdown, Header, Text, TextInput } from "../../../index";

export function DateTimeExample() {
  const [timestamp, setTimestamp] = useState("2026-12-03T17:07:00Z");
  const [zone, setZone] = useState("");
  return <Card className="mx-demo-card" aria-labelledby="date-time-example-title">
    <Header id="date-time-example-title" variant="h2" className="mx-demo-control-title">Date and time</Header>
    <Text variant="sm">One database timestamp, displayed locally or in a chosen time zone.</Text>
    <TextInput label="Database timestamp" value={timestamp} onChange={(event) => setTimestamp(event.target.value)} description="Timestamps without a zone are treated as UTC." />
    <Dropdown label="Display time zone" value={zone} onChange={setZone} options={[
      { value: "", label: "My local time" }, { value: "UTC", label: "UTC" },
      { value: "America/Los_Angeles", label: "Los Angeles" }, { value: "America/New_York", label: "New York" },
      { value: "Europe/London", label: "London" }, { value: "Asia/Tokyo", label: "Tokyo" }
    ]} />
    <Text><DateTime value={timestamp} timeZone={zone || undefined} showTimeZone fallback="Enter a valid timestamp." /></Text>
  </Card>;
}
