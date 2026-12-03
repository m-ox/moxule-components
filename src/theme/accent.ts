import type { CSSProperties } from "react";
import type { ThemeMode, ThemeTokens } from "./theme";

export interface AccentTokens {
  text: string;
  chromeText: string;
  color: string;
  softBg: string;
  softText: string;
  thumb: string;
  thumbText: string;
  checkedThumb: string;
  checkedThumbText: string;
  sunThumb: string;
  sunThumbText: string;
  moonThumb: string;
  moonThumbText: string;
}

function channels(hex: string): number[] | undefined {
  let value = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(value)) value = value.split("").map((digit) => digit + digit).join("");
  if (!/^[0-9a-f]{6}$/i.test(value)) return undefined;
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
}
function luminance(hex: string) {
  const rgb = channels(hex);
  if (!rgb) return NaN;
  const values = rgb.map((channel) => { const value = channel / 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; });
  return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
}
function contrast(a: string, b: string) { const x = luminance(a); const y = luminance(b); return Number.isFinite(x) && Number.isFinite(y) ? (Math.max(x, y) + .05) / (Math.min(x, y) + .05) : Infinity; }
function mix(hex: string, target: number, amount: number) {
  const rgb = channels(hex);
  if (!rgb) return hex;
  return `#${rgb.map((channel) => Math.round(channel * (1 - amount) + target * amount).toString(16).padStart(2, "0")).join("")}`;
}
function readable(color: string, backgrounds: string[], ratio: number, target: number) {
  for (let step = 0; step <= 100; step++) {
    const candidate = mix(color, target, step / 100);
    if (backgrounds.every((background) => contrast(candidate, background) >= ratio)) return candidate;
  }
  return mix(color, target, 1);
}
function ink(background: string) { return contrast("#000000", background) >= contrast("#ffffff", background) ? "#000000" : "#ffffff"; }

/** Retains the accent hue, adjusting shades only as necessary for contrast. */
export function deriveAccentTokens(palette: ThemeTokens, components: ThemeTokens, mode: ThemeMode): AccentTokens {
  const target = mode === "light" ? 0 : 255;
  const softBg = readable(palette.buttonSecondaryBg, [components.text], 4.5, mode === "light" ? 255 : 0);
  const backgrounds = [components.surface, components.pageShellBg, components.controlBg, components.buttonSecondaryBg, softBg];
  const thumb = readable(palette.buttonPrimaryBg, [components.buttonSecondaryBg, components.buttonSecondaryBgHover], 3, target);
  const trackTarget = luminance(components.buttonPrimaryBg) < .179 ? 255 : 0;
  const checkedThumb = readable(palette.buttonPrimaryBg, [components.buttonPrimaryBg, components.buttonPrimaryBgHover], 3, trackTarget);
  const sunThumb = readable(palette.buttonPrimaryBg, ["#f4c25b", "#edb447"], 3, 0);
  const moonThumb = readable(palette.buttonPrimaryBg, ["#202e50", "#2b3d65"], 3, 255);
  return {
    sunThumb, sunThumbText: ink(sunThumb), moonThumb, moonThumbText: ink(moonThumb),
    text: readable(palette.buttonGhostText, backgrounds, 4.5, target),
    chromeText: readable(palette.buttonGhostText, [components.chromeBg], 4.5, ink(components.chromeBg) === "#ffffff" ? 255 : 0),
    color: readable(palette.buttonPrimaryBg, backgrounds, 3, target),
    softBg, softText: readable(components.text, [softBg], 4.5, target),
    thumb, thumbText: ink(thumb), checkedThumb, checkedThumbText: ink(checkedThumb)
  };
}

export function toAccentCssVariables(tokens: AccentTokens): CSSProperties {
  return {
    "--mx-accent-sun-thumb": tokens.sunThumb,
    "--mx-accent-sun-thumb-text": tokens.sunThumbText,
    "--mx-accent-moon-thumb": tokens.moonThumb,
    "--mx-accent-moon-thumb-text": tokens.moonThumbText,
    "--mx-accent-text": tokens.text,
    "--mx-accent-chrome-text": tokens.chromeText,
    "--mx-accent-color": tokens.color,
    "--mx-accent-soft-bg": tokens.softBg,
    "--mx-accent-soft-text": tokens.softText,
    "--mx-accent-thumb": tokens.thumb,
    "--mx-accent-thumb-text": tokens.thumbText,
    "--mx-accent-checked-thumb": tokens.checkedThumb,
    "--mx-accent-checked-thumb-text": tokens.checkedThumbText
  } as CSSProperties;
}
