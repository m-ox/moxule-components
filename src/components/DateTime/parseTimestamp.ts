/** Zone-less database timestamps are UTC unless the caller opts into local input. */
export function parseTimestamp(value: string | number | Date | null | undefined, assumeUTC = true): Date | undefined {
  if (value == null || value === "") return;
  if (value instanceof Date || typeof value === "number") {
    const date = new Date(value instanceof Date ? value.getTime() : value);
    return Number.isFinite(date.getTime()) ? date : undefined;
  }
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})[Tt ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?([Zz]|[+-]\d{2}(?::?\d{2})?)?$/);
  if (!match) return;
  const [, year, month, day, hour, minute, second = "00", fraction = "", rawZone] = match;
  const y = Number(year), m = Number(month), d = Number(day);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const length = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  if (!length || d < 1 || d > length || Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return;
  const zone = !rawZone ? assumeUTC ? "Z" : "" : /^[zZ]$/.test(rawZone) ? "Z"
    : rawZone.length === 3 ? `${rawZone}:00` : rawZone.replace(/^([+-]\d{2})(\d{2})$/, "$1:$2");
  const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}.${fraction.padEnd(3, "0").slice(0, 3)}${zone}`);
  if (!rawZone && !assumeUTC && (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d || date.getHours() !== Number(hour) || date.getMinutes() !== Number(minute))) return;
  return Number.isFinite(date.getTime()) ? date : undefined;
}
