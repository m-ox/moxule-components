import { useEffect, useRef, useState } from "react";
import { Button, ColorPicker, normalizeHexColor } from "../../index";
import { getThemeTokens } from "../../theme/theme";
import { useDemoPreferences } from "../DemoProvider";

export function ThemeHexInput() {
  const { theme, customColor, setCustomColor } = useDemoPreferences();
  const base = customColor ?? getThemeTokens(theme, "light").buttonPrimaryBg;
  const [draft, setDraft] = useState(base);
  const input = useRef<HTMLInputElement>(null);
  const validate = (value: string) => !value.trim() ? "Enter a hex color." : normalizeHexColor(value) ? "" : "Use 3 or 6 hex digits (0–9, A–F), like #5f4a89.";
  const [error, setError] = useState("");
  useEffect(() => { setDraft(base); setError(""); }, [base]);
  return <form className="mx-demo-hex-input" onSubmit={(event) => {
    event.preventDefault();
    const color = normalizeHexColor(draft);
    if (!color) { setError(validate(draft)); input.current?.focus(); return; }
    setDraft(color); setError(""); setCustomColor(color);
  }}>
    <ColorPicker ref={input} label="Custom theme hex" placeholder="#5f4a89" value={draft} onChange={(value) => { setDraft(value); if (error) setError(validate(value)); }} error={error} onBlur={() => setError(validate(draft))} autoCapitalize="none" autoComplete="off" spellCheck={false} />
    <Button type="submit">Apply color</Button>
  </form>;
}
