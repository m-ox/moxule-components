import { Section } from "../../../index";
import { SpacerExample } from "../../components/examples/SpacerExample";
import { CardExample } from "../../components/examples/CardExample";
import { DataGridExample } from "../../components/examples/DataGridExample";
import { AppSitemap } from "./sections/AppSitemap";

export function LayoutComponentsPage() {
  return <Section title="Layout Components" description="A little breathing room and a map of the app." headingLevel="h1" headingProps={{ className: "mx-demo-title" }} className="mx-demo-stack">
    <div className="mx-demo-controls-grid"><SpacerExample /><CardExample /></div>
    <DataGridExample />
    <AppSitemap />
  </Section>;
}
