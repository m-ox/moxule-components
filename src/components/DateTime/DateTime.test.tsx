import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { DateTime } from "./DateTime";
import { parseTimestamp } from "./parseTimestamp";

it("renders a semantic timestamp locally by default with a complete accessible label", () => {
  const ref = createRef<HTMLElement>();
  const value = "2026-12-03T17:07:00Z";
  const { container } = render(<DateTime ref={ref} value={value} locale="en-US" />);
  const time = container.querySelector("time")!;
  const date = new Date(value);
  const expectedDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
  const expectedTime = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
  expect(time).toHaveTextContent(`${expectedDate} · ${expectedTime}`);
  expect(time).toHaveAttribute("datetime", "2026-12-03T17:07:00.000Z");
  expect(time.getAttribute("aria-label")).toContain("2026");
  expect(ref.current).toBe(time);
});

it("changes the display zone without changing the underlying instant, including date rollover", () => {
  const { container, rerender } = render(<DateTime value="2026-12-03T01:07:00Z" timeZone="America/Los_Angeles" locale="en-US" hour12 showYear />);
  const time = container.querySelector("time")!;
  expect(time).toHaveTextContent("Dec 2, 2026 · 5:07 PM PST");
  rerender(<DateTime value="2026-12-03T01:07:00Z" timeZone="Asia/Tokyo" locale="en-US" hour12 showTimeZone={false} />);
  expect(time).toHaveTextContent("Dec 3 · 10:07 AM");
  expect(time).toHaveAttribute("datetime", "2026-12-03T01:07:00.000Z");
});

it("uses daylight-saving rules for the requested IANA zone", () => {
  const { rerender } = render(<DateTime value="2026-03-08T09:30:00Z" timeZone="America/Los_Angeles" locale="en-US" format="time" hour12 />);
  expect(screen.getByText("1:30 AM PST")).toBeInTheDocument();
  rerender(<DateTime value="2026-03-08T10:30:00Z" timeZone="America/Los_Angeles" locale="en-US" format="time" hour12 />);
  expect(screen.getByText("3:30 AM PDT")).toBeInTheDocument();
});

it("handles SQL timestamps, offsets and sub-millisecond precision consistently", () => {
  for (const value of ["2026-12-03 17:07:00.123456+00", "2026-12-03T19:07:00.123+0200", "2026-12-03 17:07:00.123"]) {
    expect(parseTimestamp(value)?.toISOString()).toBe("2026-12-03T17:07:00.123Z");
  }
  const wall = parseTimestamp("2026-12-03 17:07:00", false)!;
  expect(wall.getHours()).toBe(17);
  const date = new Date("2026-12-03T17:07:00Z");
  expect(parseTimestamp(date)?.getTime()).toBe(date.getTime());
  expect(parseTimestamp(date)).not.toBe(date);
  expect(parseTimestamp(date.getTime())?.getTime()).toBe(date.getTime());
  expect(parseTimestamp(0)?.toISOString()).toBe("1970-01-01T00:00:00.000Z");
});

it("rejects malformed and rollover dates and renders a configurable fallback", () => {
  for (const value of [null, undefined, "", "not a date", "2026-02-31T10:00:00Z", "2026-12-03T25:00:00Z", "2026-12-03", NaN, new Date(NaN)]) {
    expect(parseTimestamp(value)).toBeUndefined();
  }
  const { container, rerender } = render(<DateTime value={null} fallback="No timestamp" />);
  expect(screen.getByText("No timestamp").tagName).toBe("SPAN");
  expect(container.querySelector("time")).toBeNull();
  rerender(<DateTime value="2026-12-03T17:07:00Z" timeZone="Invalid/Zone" fallback="Unknown zone" />);
  expect(screen.getByText("Unknown zone")).toBeInTheDocument();
});

it("supports date-only output, localized formatting, 24-hour time and native overrides", () => {
  const { container, rerender } = render(<DateTime value="2026-12-03T17:07:00Z" locale="en-GB" timeZone="UTC" format="date" showYear class="custom" title="Original timestamp" aria-label="Saved date" />);
  const time = container.querySelector("time")!;
  expect(time).toHaveTextContent("3 Dec 2026");
  expect(time).toHaveClass("custom");
  expect(time).toHaveAttribute("title", "Original timestamp");
  expect(time).toHaveAccessibleName("Saved date");
  rerender(<DateTime value="2026-12-03T17:07:00Z" locale="en-GB" timeZone="UTC" format="time" hour12={false} showTimeZone={false} />);
  expect(screen.getByText("17:07")).toBeInTheDocument();
});
