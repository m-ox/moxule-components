import { useState } from "react";
import { Card, ColorPicker, Header, Text, normalizeHexColor } from "../../../../index";

export function ColorPickerExample() {
  const [value, setValue] = useState("#5f4a89");
  const [error, setError] = useState("");
  return <Card className="mx-demo-card" aria-labelledby="color-picker-demo-title">
    <Header id="color-picker-demo-title" variant="h3" className="mx-demo-control-title">Color picker</Header>
    <Text variant="sm">Choose a swatch to open your system picker, or type a hex value.</Text>
    <ColorPicker label="Example color" value={value} error={error} onChange={(next) => { setValue(next); if (normalizeHexColor(next)) setError(""); }} onBlur={() => setError(normalizeHexColor(value) ? "" : "Enter a 3- or 6-digit hex color.")} />
  </Card>;
}
