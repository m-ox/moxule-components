import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ThemeProvider, type FontStyleName, type ThemeMode, type ThemeName } from "../index";

import { loadSessionPreferences, saveSessionPreferences, type DemoDensity, type DemoSize } from "./preferences";
export type { DemoDensity, DemoSize } from "./preferences";

const demoRadii={detail:4,inset:8,control:12,panel:20};

interface DemoPreferences {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  customColor?: string;
  backdropTheme: ThemeName;
  setBackdropTheme: (theme: ThemeName) => void;
  backdropColor?: string;
  accentTheme: ThemeName;
  setAccentTheme: (theme: ThemeName) => void;
  accentColor?: string;
  setAccentColor: (color: string | undefined) => void;
  setBackdropColor: (color: string | undefined) => void;
  setCustomColor: (color: string | undefined) => void;
  fontStyle: FontStyleName;
  setFontStyle: (fontStyle: FontStyleName) => void;
  size: DemoSize;
  setSize: (size: DemoSize) => void;
  density: DemoDensity;
  setDensity: (density: DemoDensity) => void;
}

const DemoContext = createContext<DemoPreferences | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadSessionPreferences);
  const [mode, setMode] = useState<ThemeMode>(initial.mode);
  const [theme, setPresetTheme] = useState<ThemeName>(initial.theme);
  const [customColor, setCustomColor] = useState<string | undefined>(initial.customColor);
  const [backdropTheme, setBackdropPreset] = useState<ThemeName>(initial.backdropTheme ?? initial.theme);
  const [backdropColor, setBackdropColor] = useState<string | undefined>(initial.backdropColor ?? (initial.backdropTheme ? undefined : initial.customColor));
  const [accentTheme, setAccentPreset] = useState<ThemeName>(initial.accentTheme ?? "tertiary");
  const [accentColor, setAccentColor] = useState<string | undefined>(initial.accentColor);
  const setAccentTheme = (next: ThemeName) => { setAccentPreset(next); setAccentColor(undefined); };
  const setBackdropTheme = (next: ThemeName) => { setBackdropPreset(next); setBackdropColor(undefined); };
  const setTheme = (next: ThemeName) => { setPresetTheme(next); setCustomColor(undefined); };
  const [fontStyle, setFontStyle] = useState<FontStyleName>(initial.fontStyle);
  const [size, setSize] = useState<DemoSize>(initial.size);
  const [density, setDensity] = useState<DemoDensity>(initial.density);
  useEffect(() => { saveSessionPreferences({ mode, theme, customColor, backdropTheme, backdropColor, accentTheme, accentColor, fontStyle, size, density }); }, [mode, theme, customColor, backdropTheme, backdropColor, accentTheme, accentColor, fontStyle, size, density]);

  return (
    <DemoContext.Provider value={{ mode, setMode, theme, setTheme, customColor, setCustomColor, backdropTheme, setBackdropTheme, backdropColor, setBackdropColor, accentTheme, setAccentTheme, accentColor, setAccentColor, fontStyle, setFontStyle, size, setSize, density, setDensity }}>
      <ThemeProvider radii={demoRadii} mode={mode} theme={theme} primaryColor={customColor} backdropTheme={backdropTheme} backdropColor={backdropColor} accentTheme={accentTheme} accentColor={accentColor} fontStyle={fontStyle} data-demo-size={size} data-demo-density={density} className="mx-demo">
        {children}
      </ThemeProvider>
    </DemoContext.Provider>
  );
}

export function useDemoPreferences() {
  const preferences = useContext(DemoContext);
  if (!preferences) throw new Error("useDemoPreferences requires DemoProvider.");
  return preferences;
}
