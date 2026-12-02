import { useId } from "react";
import { Dropdown, type ThemeName } from "../../index";
import { useDemoPreferences } from "../DemoProvider";
import { ThemeHexInput } from "./ThemeHexInput";

export const themeOptions: Array<{ label: string; value: ThemeName }> = [
  { label: "Primary", value: "primary" }, { label: "Secondary", value: "secondary" },
  { label: "Tertiary", value: "tertiary" }, { label: "Blue", value: "blue" },
  { label: "Red", value: "red" }, { label: "Green", value: "green" },
  { label: "Purple", value: "purple" }, { label: "Pink", value: "pink" }
];

export function BackdropControls() {
  const { backdropTheme, setBackdropTheme, backdropColor } = useDemoPreferences();
  const id = useId();
  return <fieldset className="mx-demo-palette-controls">
    <legend>Backdrop &amp; navbar</legend>
    <label htmlFor={id} className="mx-demo-label">Backdrop theme</label>
    <Dropdown id={id} value={backdropColor ? "" : backdropTheme} onChange={(next) => setBackdropTheme(next as ThemeName)}
      options={backdropColor ? [{ label: "Custom color", value: "", disabled: true }, ...themeOptions] : themeOptions} />
    <ThemeHexInput target="backdrop" />
  </fieldset>;
}
