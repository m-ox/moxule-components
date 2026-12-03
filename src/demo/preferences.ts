import { normalizeHexColor, isThemeName, type ThemeMode, type ThemeName } from "../theme/theme";
import { isFontStyleName, type FontStyleName } from "../system/fonts";

export type DemoSize = "small" | "medium" | "large";
export type DemoDensity = "comfortable" | "compact";
export interface DemoPreferenceValues {
  mode: ThemeMode;
  theme: ThemeName;
  customColor?: string;
  backdropTheme?: ThemeName;
  backdropColor?: string;
  accentTheme?: ThemeName;
  accentColor?: string;
  fontStyle: FontStyleName;
  size: DemoSize;
  density: DemoDensity;
}

export const preferencesStorageKey = "moxule-components.demo.preferences";
const defaults: DemoPreferenceValues = { mode: "light", theme: "primary", fontStyle: "clear", size: "medium", density: "comfortable" };
const fontAliases = new Map<string, FontStyleName>([["gudea", "clear"], ["nunito-sans", "playful"], ["dm-sans", "stark"], ["manrope", "bizarre"]]);

export function loadSessionPreferences(): DemoPreferenceValues {
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(preferencesStorageKey) ?? "null");
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return { ...defaults };
    const values = stored as Record<string, unknown>;
    return {
      ...(typeof values.accentTheme === "string" && isThemeName(values.accentTheme) ? { accentTheme: values.accentTheme } : {}),
      ...(typeof values.accentColor === "string" && normalizeHexColor(values.accentColor) ? { accentColor: normalizeHexColor(values.accentColor) } : {}),
      ...(typeof values.backdropTheme === "string" && isThemeName(values.backdropTheme) ? { backdropTheme: values.backdropTheme } : {}),
      ...(typeof values.backdropColor === "string" && normalizeHexColor(values.backdropColor) ? { backdropColor: normalizeHexColor(values.backdropColor) } : {}),
      ...(typeof values.customColor === "string" && normalizeHexColor(values.customColor) ? { customColor: normalizeHexColor(values.customColor) } : {}),
      mode: values.mode === "light" || values.mode === "dark" ? values.mode : defaults.mode,
      theme: typeof values.theme === "string" && isThemeName(values.theme) ? values.theme : defaults.theme,
      fontStyle: typeof values.fontStyle === "string"
        ? isFontStyleName(values.fontStyle) ? values.fontStyle : fontAliases.get(values.fontStyle) ?? defaults.fontStyle
        : defaults.fontStyle,
      size: values.size === "small" || values.size === "medium" || values.size === "large" ? values.size : defaults.size,
      density: values.density === "comfortable" || values.density === "compact" ? values.density : defaults.density
    };
  } catch {
    return { ...defaults };
  }
}

export function saveSessionPreferences(preferences: DemoPreferenceValues) {
  try {
    window.sessionStorage.setItem(preferencesStorageKey, JSON.stringify(preferences));
  } catch {
    // Preferences still work for the mounted app if browser storage is unavailable.
  }
}
