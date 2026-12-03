export type InputDataType = "text" | "integer" | "decimal" | "currency";

export function numberCodec(dataType: InputDataType, locale = "en-US", currency = "USD", fractionDigits?: number) {
  const options: Intl.NumberFormatOptions = dataType === "currency"
    ? { style: "currency", currency }
    : { maximumFractionDigits: dataType === "integer" ? 0 : 20 };
  if (fractionDigits !== undefined) {
    options.minimumFractionDigits = fractionDigits;
    options.maximumFractionDigits = fractionDigits;
  }
  const formatter = new Intl.NumberFormat(locale, options);
  const editor = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 });
  const parts = formatter.formatToParts(-12345.6);
  const decimal = new Intl.NumberFormat(locale).formatToParts(1.1).find((part) => part.type === "decimal")?.value ?? ".";
  const groups = parts.filter((part) => part.type === "group" || part.type === "currency").map((part) => part.value);
  const minus = parts.find((part) => part.type === "minusSign")?.value ?? "-";
  const digits = Array.from({ length: 10 }, (_, digit) => new Intl.NumberFormat(locale, { useGrouping: false }).format(digit));
  const parse = (draft: string): number | null | undefined => {
    let text = draft.trim();
    if (!text) return null;
    for (const group of groups) text = text.split(group).join("");
    digits.forEach((digit, index) => { text = text.split(digit).join(String(index)); });
    text = text.split(minus).join("-").split(decimal).join(".").replace(/[\s\u200e\u200f\u061c]/g, "");
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return undefined;
    const value = Number(text);
    return Number.isFinite(value) && (dataType !== "integer" || Number.isInteger(value)) ? value : undefined;
  };
  return {
    parse,
    format: (value: number | null) => value === null ? "" : formatter.format(value),
    edit: (value: number | null) => value === null ? "" : editor.format(value),
    round: (value: number) => parse(formatter.format(value)) ?? value
  };
}

export function numericValue(value: string | number | null | undefined): number | null {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function numberError(value: number | null | undefined, min?: string | number, max?: string | number, step?: string | number) {
  if (value === undefined) return "Enter a valid number.";
  if (value === null) return "";
  const lower = numericValue(min);
  const upper = numericValue(max);
  if (lower !== null && value < lower) return `Use a value of at least ${lower}.`;
  if (upper !== null && value > upper) return `Use a value of at most ${upper}.`;
  const increment = step === "any" ? null : numericValue(step);
  if (increment !== null && increment > 0) {
    const steps = (value - (lower ?? 0)) / increment;
    if (Math.abs(steps - Math.round(steps)) > 1e-7) return `Use increments of ${increment}.`;
  }
  return "";
}
