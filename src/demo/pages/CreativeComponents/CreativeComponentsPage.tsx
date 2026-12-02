import { Section } from "../../../index";
import { FontStylePreview } from "./sections/FontStylePreview";
import { ThemeColorPreview } from "./sections/ThemeColorPreview";

export function CreativeComponentsPage() {
  return <Section title="Creative Components" description="Play with color and type. Your choices follow you throughout the app." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <FontStylePreview />
    <ThemeColorPreview />
  </Section>;
}
