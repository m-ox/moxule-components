import { Section } from "../../../index";
import { FontStylePreview } from "./sections/FontStylePreview";
import { ThemeColorPreview } from "./sections/ThemeColorPreview";
import { ColorPickerExample } from "../../components/examples/ColorPickerExample";

export function CreativeComponentsPage() {
  return <Section title="Creative Components" description="Play with color and type. Your choices follow you throughout the app." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <FontStylePreview />
    <ThemeColorPreview />
    <div className="mx-demo-controls-grid"><ColorPickerExample /></div>
  </Section>;
}
