export function dateKey(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function parseDate(value?: string): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0); date.setFullYear(year, month - 1, day); date.setHours(12, 0, 0, 0);
  return dateKey(date) === value ? date : undefined;
}
export function parseMonth(value?: string): Date | undefined { return parseDate(`${value}-01`); }
export function addDays(date: Date, days: number): Date { const next = new Date(date); next.setDate(next.getDate() + days); return next; }
export function addMonths(date: Date, months: number): Date {
  const next = new Date(date); next.setDate(1); next.setMonth(next.getMonth() + months);
  const end = new Date(next); end.setMonth(end.getMonth() + 1); end.setDate(0);
  next.setDate(Math.min(date.getDate(), end.getDate())); return next;
}
