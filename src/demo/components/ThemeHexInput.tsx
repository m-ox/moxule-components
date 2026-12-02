import { useEffect, useState } from "react";
import { Button, TextInput, normalizeHexColor } from "../../index";
import { getThemeTokens } from "../../theme/theme";
import { useDemoPreferences } from "../DemoProvider";

export function ThemeHexInput() {
  const { theme, customColor, setCustomColor } = useDemoPreferences();
  const base = customColor ?? getThemeTokens(theme, "light").buttonPrimaryBg;
  const [draft, setDraft] = useState(base);
  const [error, setError] = useState("");
  useEffect(() => { setDraft(base); setError(""); }, [base]);
  return <form className="mx-demo-hex-input" onSubmit={(event) => {
    event.preventDefault();
    const color = normalizeHexColor(draft);
    if (!color) { setError("Enter a 3- or 6-digit hex color, like #5f4a89."); return; }
    setDraft(color); setError(""); setCustomColor(color);
  }}>
    <TextInput label="Custom theme hex" placeholder="#5f4a89" value={draft} onChange={(event) => { setDraft(event.target.value); setError(""); }} error={error} autoCapitalize="none" autoComplete="off" spellCheck={false} />
    <Button type="submit">Apply color</Button>
  </form>;
}
