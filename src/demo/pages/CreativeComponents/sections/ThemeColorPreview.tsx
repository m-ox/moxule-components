import { ThemePaletteControl } from "../../../components/ThemePaletteControl";
import { Section } from "../../../../index";

export function ThemeColorPreview() {
  return <Section id="theme-colors" title="Theme Color Preview"
    description="Choose a preset or pick a color, then apply it to components or the backdrop."
    headingLevel="h2" headingProps={{ className: "mx-demo-section-title" }}
    descriptionProps={{ variant: "sm", className: "mx-demo-description" }}>
    <ThemePaletteControl />
    <ThemePaletteControl target="backdrop" />
    <ThemePaletteControl target="accent" />
  </Section>;
}
