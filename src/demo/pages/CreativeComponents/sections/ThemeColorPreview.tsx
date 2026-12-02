import { BackdropControls, themeOptions } from "../../../components/BackdropControls";
import { ThemeHexInput } from "../../../components/ThemeHexInput";
import { Button, Card, Dropdown, Header, Section, Text, type ThemeName } from "../../../../index";
import { useDemoPreferences } from "../../../DemoProvider";

export function ThemeColorPreview() {
  const { theme, setTheme, customColor } = useDemoPreferences();
  return (
    <Section
      id="theme-colors"
      title="Theme Color Preview"
      description="Pair a backdrop and navbar palette with independent colors for cards and controls."
      headingLevel="h2"
      headingProps={{ className: "mx-demo-section-title" }}
      descriptionProps={{ variant: "sm", className: "mx-demo-description" }}
    >
      <div className="mx-demo-palette-settings">
        <fieldset className="mx-demo-palette-controls">
          <legend>Components</legend>
          <label className="mx-demo-label" htmlFor="component-theme-selector">Component theme</label>
          <Dropdown id="component-theme-selector" aria-label="Theme selector" value={customColor ? "" : theme} options={customColor ? [{ label: "Custom color", value: "", disabled: true }, ...themeOptions] : themeOptions} onChange={(value) => setTheme(value as ThemeName)} className="mx-demo-theme-select" />
          <ThemeHexInput />
        </fieldset>
        <BackdropControls />
      </div>
      <div className="mx-demo-preview-grid">
        {themeOptions.slice(0, 3).map((item) => (
          <Card key={item.value} color={item.value} className="mx-demo-card">
            <Header variant="h3" color={item.value} className="mx-demo-theme-title">{item.label}</Header>
            <Text variant="sm" color={item.value} className="mx-demo-card-copy">Use {item.label.toLowerCase()} for foreground components.</Text>
            <Button size="sm" color={item.value} variant={!customColor && theme === item.value ? "primary" : "secondary"} onClick={() => setTheme(item.value)}>
              {!customColor && theme === item.value ? "Selected" : `Use ${item.label}`}
            </Button>
          </Card>
        ))}
      </div>
    </Section>
  );
}
