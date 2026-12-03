import { Button, Card, Header, Section, Text } from "../../../../index";
import { useDemoPreferences } from "../../../DemoProvider";
import { fontFamilyLabels, fontStyleLabels, fontStyleNames } from "../../../../system/fonts";

export function FontStylePreview() {
  const { fontStyle, setFontStyle } = useDemoPreferences();
  return (
    <Section
      id="font-styles"
      title="Font Style Preview"
      description="Four different moods for headings, text, and controls. Clear keeps Gudea as the default."
      headingLevel="h2"
      headingProps={{ className: "mx-demo-section-title" }}
      descriptionProps={{ variant: "sm", className: "mx-demo-description" }}
    >
      <div className="mx-demo-preview-grid">
        {fontStyleNames.map((font) => (
          <Card key={font} className="mx-demo-card mx-demo-font-sample" data-demo-font={font} aria-label={fontStyleLabels[font]}>
            <Header variant="h3" className="mx-demo-font">{fontStyleLabels[font]}</Header>
            <Text variant="sm">{fontFamilyLabels[font]}{font === "clear" ? " · Default" : ""}</Text>
            <Text variant="sm" className="mx-demo-card-copy">The quick brown fox jumps over the lazy dog.</Text>
            <Button size="sm" variant={fontStyle === font ? "primary" : "secondary"} onClick={() => setFontStyle(font)}>
              {fontStyle === font ? "Selected" : `Use ${fontStyleLabels[font]}`}
            </Button>
          </Card>
        ))}
      </div>
    </Section>
  );
}
