import { ThemeHexInput } from "../../components/ThemeHexInput";
import { Button, Card, Dropdown, Header, Section, Text, type ThemeName } from "../../../index";
import { useDemoPreferences } from "../../DemoProvider";

export function ThemesPage() {
  const { theme, setTheme, customColor } = useDemoPreferences();
  return <Section title="Themes" headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-focused-page">
    <label htmlFor="theme-preview">Color palette</label>
    <Dropdown id="theme-preview" value={customColor ? "" : theme} onChange={(value) => setTheme(value as ThemeName)} options={[...(customColor ? [{ value: "", label: "Custom color", disabled: true }] : []), ...["primary", "secondary", "tertiary", "blue", "red", "green", "purple", "pink"].map((value) => ({ value, label: value }))]} />
    <ThemeHexInput />
    <div className="mx-demo-palette" aria-label="Palette colors"><span /><span /><span /><span /></div>
    <Card freestyle className="mx-demo-theme-specimen">
      <Header variant="h2">A change of mood.</Header>
      <Text>See how your palette brings surfaces, text, and actions together.</Text>
      <div className="mx-demo-actions"><Button>Primary action</Button><Button variant="secondary">Secondary action</Button></div>
    </Card>
  </Section>;
}
