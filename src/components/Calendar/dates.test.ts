import { addDays, addMonths, dateKey, parseDate } from "./dates";

it("validates calendar dates without UTC parsing and rejects rollover dates", () => {
  expect(dateKey(parseDate("2024-02-29")!)).toBe("2024-02-29");
  for (const value of ["2026-02-29", "2026-04-31", "2026-13-01", "bad", "2026-1-1"]) expect(parseDate(value)).toBeUndefined();
  expect(dateKey(addDays(parseDate("2026-12-31")!, 1))).toBe("2027-01-01");
  expect(dateKey(addMonths(parseDate("2024-01-31")!, 1))).toBe("2024-02-29");
  expect(dateKey(addMonths(parseDate("2024-02-29")!, 12))).toBe("2025-02-28");
});
