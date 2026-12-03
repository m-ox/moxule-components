import { describe, expect, it } from "vitest";
import { deriveThemeFromColor, normalizeHexColor, themeTokens, type ThemeMode, type ThemeName } from "./theme";

function parseHexColor(color: string): [number, number, number] {
  const normalized = color.trim().replace(/^#/, "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((value) => `${value}${value}`)
          .join("")
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    throw new Error(`Only 3- and 6-digit hex colors are supported in contrast tests. Received: ${color}`);
  }

  const value = Number.parseInt(expanded, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toLinearChannel(channel: number): number {
  const sRgb = channel / 255;
  return sRgb <= 0.03928 ? sRgb / 12.92 : ((sRgb + 0.055) / 1.055) ** 2.4;
}

function luminance(color: string): number {
  const [r, g, b] = parseHexColor(color);
  return 0.2126 * toLinearChannel(r) + 0.7152 * toLinearChannel(g) + 0.0722 * toLinearChannel(b);
}

function contrastRatio(foreground: string, background: string): number {
  const fg = luminance(foreground);
  const bg = luminance(background);
  const lighter = Math.max(fg, bg);
  const darker = Math.min(fg, bg);
  return (lighter + 0.05) / (darker + 0.05);
}

function compositeHover(overlay: string, background: string): string {
  const values = overlay.match(/[\d.]+/g)?.map(Number);
  if (!values || values.length !== 4) throw new Error(`Expected an rgba hover color: ${overlay}`);
  const alpha = values[3];
  return `#${parseHexColor(background).map((channel, index) =>
    Math.round(values[index] * alpha + channel * (1 - alpha)).toString(16).padStart(2, "0")
  ).join("")}`;
}

const AA_TEXT_CONTRAST = 4.5;
const allThemes = Object.keys(themeTokens) as ThemeName[];
const allModes: ThemeMode[] = ["light", "dark"];

describe("theme contrast compliance", () => {
  for (const theme of allThemes) {
    for (const mode of allModes) {
      const tokens = themeTokens[theme][mode];
      const scope = `${theme}/${mode}`;

      it(`${scope} keeps readable text and controls`, () => {
        const readablePairs: Array<[label: string, fg: string, bg: string]> = [
          ["surface text", tokens.text, tokens.surface],
          ["page text and focus ring", tokens.text, tokens.pageShellBg],
          ["focus ring on secondary controls", tokens.text, tokens.buttonSecondaryBg],
          ["text on inset dropdown hover", tokens.text, tokens.buttonSecondaryBgHover],
          ["text on inset dropdown", tokens.text, tokens.buttonSecondaryBg],
          ["chrome text", tokens.chromeText, tokens.chromeBg],
          ["primary button", tokens.buttonPrimaryText, tokens.buttonPrimaryBg],
          ["primary button hover", tokens.buttonPrimaryText, tokens.buttonPrimaryBgHover],
          ["secondary button", tokens.buttonSecondaryText, tokens.buttonSecondaryBg],
          ["secondary button hover", tokens.buttonSecondaryText, tokens.buttonSecondaryBgHover],
          ["success", tokens.successText, tokens.successBg],
          ["success hover", tokens.successText, tokens.successBgHover],
          ["warning", tokens.warningText, tokens.warningBg],
          ["warning hover", tokens.warningText, tokens.warningBgHover],
          ["error", tokens.errorText, tokens.errorBg],
          ["error hover", tokens.errorText, tokens.errorBgHover],
          ["neutral", tokens.neutralText, tokens.neutralBg],
          ["neutral hover", tokens.neutralText, tokens.neutralBgHover],
          ["ghost text and control accents", tokens.buttonGhostText, tokens.surface],
          ["ghost text on page", tokens.buttonGhostText, tokens.pageShellBg],
          ["ghost hover on surface", tokens.buttonGhostText, compositeHover(tokens.buttonGhostBgHover, tokens.surface)],
          ["ghost hover on page", tokens.buttonGhostText, compositeHover(tokens.buttonGhostBgHover, tokens.pageShellBg)]
        ];

        for (const [label, fg, bg] of readablePairs) {
          const ratio = contrastRatio(fg, bg);
          expect(ratio, `${scope} ${label} contrast=${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(
            AA_TEXT_CONTRAST
          );
        }
      });

    }
  }
});


describe("custom hex palettes", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const color of ["#000000", "#ffffff", "#777777", "#5f4a89", "#dd9aaa", "#ff0000", "#00ff00", "#0000ff", "#00ffff", "#ffff00"]) {
      it(`${color}/${mode} maintains readable surfaces and actions`, () => {
        const tokens = deriveThemeFromColor(color, mode);
        for (const [fg, bg] of [
          [tokens.text, tokens.surface], [tokens.text, tokens.pageShellBg],
          [tokens.controlText, tokens.controlBg], [tokens.controlText, tokens.controlBgHover],
          [tokens.chromeText, tokens.chromeBg],
          [tokens.buttonPrimaryText, tokens.buttonPrimaryBg], [tokens.buttonPrimaryText, tokens.buttonPrimaryBgHover],
          [tokens.buttonSecondaryText, tokens.buttonSecondaryBg], [tokens.buttonSecondaryText, tokens.buttonSecondaryBgHover],
          [tokens.buttonGhostText, tokens.pageShellBg], [tokens.buttonGhostText, tokens.surface]
        ]) expect(contrastRatio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
  it("normalizes input and rejects malformed colors", () => {
    expect(normalizeHexColor(" AbC ")).toBe("#aabbcc");
    expect(normalizeHexColor("#5F4A89")).toBe("#5f4a89");
    expect(normalizeHexColor("#abcd")).toBeUndefined();
    expect(() => deriveThemeFromColor("red", "light")).toThrow();
  });
});

it("keeps dark fields distinguishable from cards, including custom component colors", () => {
  const palettes = [
    ...Object.values(themeTokens).map((modes) => modes.dark),
    ...["#797d94", "#22376f", "#b250b8", "#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff"].map((color) => deriveThemeFromColor(color, "dark"))
  ];
  for (const tokens of palettes) {
    expect(contrastRatio(tokens.controlBg, tokens.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(tokens.controlBgHover, tokens.surface)).toBeGreaterThanOrEqual(3.4);
    for (const fill of [tokens.controlBg, tokens.controlBgHover]) {
      expect(contrastRatio(tokens.controlText, fill)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio("#ffc4ba", fill)).toBeGreaterThanOrEqual(3);
    }
  }
});

it("keeps light field fills in the component palette instead of deriving them from the backdrop", () => {
  for (const tokens of [
    ...Object.values(themeTokens).map((modes) => modes.light),
    deriveThemeFromColor("#797d94", "light")
  ]) {
    expect(tokens.controlBg).toBe(tokens.buttonSecondaryBg);
    expect(tokens.controlBgHover).toBe(tokens.buttonSecondaryBgHover);
    expect(tokens.controlText).toBe(tokens.buttonSecondaryText);
    expect(contrastRatio(tokens.controlText, tokens.controlBg)).toBeGreaterThanOrEqual(4.5);
  }
});

it.each(["light", "dark"] as const)("keeps custom control tints consistent when the same hue gets darker in %s mode", (mode) => {
  const deep = deriveThemeFromColor("#3c2f5c", mode);
  const brighter = deriveThemeFromColor("#785eb8", mode);
  expect(deep.buttonSecondaryBg).toBe(brighter.buttonSecondaryBg);
  expect(deep.buttonSecondaryBgHover).toBe(brighter.buttonSecondaryBgHover);
  expect(deep.buttonPrimaryBg).toBe("#3c2f5c");
  expect(brighter.buttonPrimaryBg).toBe("#785eb8");
});

it.each(["light", "dark"] as const)("keeps foreground text readable on independently selected preset backdrops in %s mode", (mode) => {
  for (const foreground of Object.values(themeTokens)) {
    for (const backdrop of Object.values(themeTokens)) {
      expect(contrastRatio(foreground[mode].text, backdrop[mode].pageShellBg)).toBeGreaterThanOrEqual(4.5);
    }
  }
});
