import { useEffect, useId, useState } from "react";
import { Button, ColorPicker, Dropdown, FieldError, normalizeHexColor, type ThemeName } from "../../index";
import { getThemeTokens } from "../../theme/theme";
import { useDemoPreferences } from "../DemoProvider";

const themeOptions: Array<{ label: string; value: ThemeName | ""; disabled?: boolean }> = [
  { label: "Primary", value: "primary" }, { label: "Secondary", value: "secondary" },
  { label: "Tertiary", value: "tertiary" }, { label: "Blue", value: "blue" },
  { label: "Red", value: "red" }, { label: "Green", value: "green" },
  { label: "Purple", value: "purple" }, { label: "Pink", value: "pink" },
  { label: "Custom color", value: "", disabled: true }
];

export function ThemePaletteControl({ target = "components" }: { target?: "components" | "backdrop" | "accent" }) {
  const preferences = useDemoPreferences();
  const accent = target === "accent";
  const backdrop = target === "backdrop";
  const theme = accent ? preferences.accentTheme : backdrop ? preferences.backdropTheme : preferences.theme;
  const color = accent ? preferences.accentColor : backdrop ? preferences.backdropColor : preferences.customColor;
  const setTheme = accent ? preferences.setAccentTheme : backdrop ? preferences.setBackdropTheme : preferences.setTheme;
  const setColor = accent ? preferences.setAccentColor : backdrop ? preferences.setBackdropColor : preferences.setCustomColor;
  const [preset, setPreset] = useState<ThemeName | "">(color ? "" : theme);
  const [draft, setDraft] = useState(color ?? getThemeTokens(theme, "light").buttonPrimaryBg);
  const [error, setError] = useState("");
  const id = useId();
  const label = accent ? "Accent theme" : backdrop ? "Backdrop & navbar" : "Component theme";
  useEffect(() => {
    setPreset(color ? "" : theme);
    setDraft(color ?? getThemeTokens(theme, "light").buttonPrimaryBg);
    setError("");
  }, [theme, color]);

  return <form className="mx-demo-theme-control" aria-labelledby={`${id}-label`} onSubmit={(event) => {
    event.preventDefault();
    if (preset) { setTheme(preset); setError(""); return; }
    const valid = normalizeHexColor(draft);
    if (!valid) { setError("Choose a valid color."); return; }
    setColor(valid); setError("");
  }}>
    <label id={`${id}-label`} htmlFor={`${id}-preset`} className="mx-text-input-label">{label}</label>
    <div className="mx-demo-theme-control-row">
      <Dropdown id={`${id}-preset`} value={preset} options={themeOptions} onChange={(next) => {
        setPreset(next as ThemeName | "");
        if (next) setDraft(getThemeTokens(next as ThemeName, "light").buttonPrimaryBg);
        setError("");
      }} />
      <ColorPicker label={label} pickerLabel={accent ? "Accent color picker" : backdrop ? "Backdrop color picker" : "Component color picker"} showHexInput={false} value={draft}
        onChange={(next) => { setDraft(next); setPreset(""); setError(""); }} />
      <Button type="submit">Apply</Button>
    </div>
    {error && <FieldError>{error}</FieldError>}
  </form>;
}
