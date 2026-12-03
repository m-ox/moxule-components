export const fontStyleNames = ["clear", "playful", "stark", "bizarre"] as const;
export type FontStyleName = typeof fontStyleNames[number];

export const fontStyleLabels: Record<FontStyleName, string> = {
  clear: "Clear",
  playful: "Playful",
  stark: "Stark",
  bizarre: "Bizarre"
};

export const fontFamilyLabels: Record<FontStyleName, string> = {
  clear: "Gudea",
  playful: "Quicksand",
  stark: "IBM Plex Mono",
  bizarre: "Fraunces"
};

export function isFontStyleName(value: string): value is FontStyleName {
  return fontStyleNames.some((font) => font === value);
}

export interface ThemeFontTokens {
  fontDisplay: string;
  fontBody: string;
  fontDisplayLetterSpacing: string;
}

export const fontStyleTokens: Record<FontStyleName, ThemeFontTokens> = {
  clear: {
    fontDisplay: '"Gudea", sans-serif',
    fontBody: '"Gudea", sans-serif',
    fontDisplayLetterSpacing: "normal"
  },
  playful: {
    fontDisplay: '"Quicksand", sans-serif',
    fontBody: '"Quicksand", sans-serif',
    fontDisplayLetterSpacing: "normal"
  },
  stark: {
    fontDisplay: '"IBM Plex Mono", monospace',
    fontBody: '"IBM Plex Mono", monospace',
    fontDisplayLetterSpacing: "normal"
  },
  bizarre: {
    fontDisplay: '"Fraunces", serif',
    fontBody: '"Fraunces", serif',
    fontDisplayLetterSpacing: "normal"
  }
};
