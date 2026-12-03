import { deriveAccentTokens } from "./accent";
import { deriveThemeFromColor, themeTokens } from "./theme";

function luminance(hex: string) {
  const rgb = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255).map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
function ratio(a: string, b: string) { const x = luminance(a); const y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

it.each(["light", "dark"] as const)("keeps accent text, selected marks, surfaces and toggle thumbs readable across mixed %s presets", (mode) => {
  for (const foreground of Object.values(themeTokens)) {
    for (const backdrop of Object.values(themeTokens)) {
      const components = { ...foreground[mode], pageShellBg: backdrop[mode].pageShellBg, chromeBg: backdrop[mode].chromeBg };
      for (const palette of Object.values(themeTokens)) {
        const accent = deriveAccentTokens(palette[mode], components, mode);
        expect(ratio(accent.chromeText, components.chromeBg), `${accent.chromeText} on chrome ${components.chromeBg}`).toBeGreaterThanOrEqual(4.5);
        for (const bg of [components.surface, components.pageShellBg, components.controlBg, components.buttonSecondaryBg, accent.softBg]) {
          expect(ratio(accent.text, bg), `${accent.text} on ${bg}`).toBeGreaterThanOrEqual(4.5);
          expect(ratio(accent.color, bg), `${accent.color} on ${bg}`).toBeGreaterThanOrEqual(3);
        }
        expect(ratio(accent.softText, accent.softBg)).toBeGreaterThanOrEqual(4.5);
        for (const bg of [components.buttonSecondaryBg, components.buttonSecondaryBgHover]) expect(ratio(accent.thumb, bg)).toBeGreaterThanOrEqual(3);
        for (const bg of [components.buttonPrimaryBg, components.buttonPrimaryBgHover]) expect(ratio(accent.checkedThumb, bg), `${accent.checkedThumb} on ${bg}`).toBeGreaterThanOrEqual(3);
        for (const bg of ["#f4c25b", "#edb447"]) expect(ratio(accent.sunThumb, bg)).toBeGreaterThanOrEqual(3);
        for (const bg of ["#202e50", "#2b3d65"]) expect(ratio(accent.moonThumb, bg)).toBeGreaterThanOrEqual(3);
        expect(ratio(accent.sunThumbText, accent.sunThumb)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(accent.moonThumbText, accent.moonThumb)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(accent.thumbText, accent.thumb)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(accent.checkedThumbText, accent.checkedThumb)).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});

it.each(["light", "dark"] as const)("keeps link hover shades readable on custom chrome backgrounds in %s mode", (mode) => {
  for (const background of ["#9482b3", "#000000", "#ffffff", "#777777", "#00ff00", "#0000ff"]) {
    for (const color of ["#a6535c", "#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff"]) {
      const components = { ...themeTokens.primary[mode], chromeBg: background };
      const accent = deriveAccentTokens(deriveThemeFromColor(color, mode), components, mode);
      expect(ratio(accent.chromeText, background), `${accent.chromeText} on ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

it.each(["light", "dark"] as const)("handles extreme custom accent colors in %s mode", (mode) => {
  for (const color of ["#000000", "#ffffff", "#777777", "#ff0000", "#00ff00", "#0000ff"]) {
    const accent = deriveAccentTokens(deriveThemeFromColor(color, mode), themeTokens.primary[mode], mode);
    expect(ratio(accent.text, themeTokens.primary[mode].surface)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(accent.softText, accent.softBg)).toBeGreaterThanOrEqual(4.5);
  }
});

it("does not generate invalid color strings for explicit CSS token overrides", () => {
  const accents = deriveAccentTokens(themeTokens.tertiary.light, { ...themeTokens.primary.light, text: "var(--app-text)", surface: "white" }, "light");
  expect(JSON.stringify(accents)).not.toMatch(/NaN/);
});
